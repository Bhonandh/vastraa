import ExpoModulesCore
import Vision
import CoreImage
import ImageIO
import UniformTypeIdentifiers

public class WardrobeVisionModule: Module {
  public func definition() -> ModuleDefinition {
    Name("WardrobeVision")
    AsyncFunction("analyzeAsync") { (uri: String) -> [String: Any] in
      return self.analyze(uri)
    }
  }

  private func analyze(_ uri: String) -> [String: Any] {
    var warnings: [String] = []
    var labels: [[String: Any]] = []
    var lines: [String] = []
    var cutout: String?
    var color: String?
    var foregroundImage: CGImage?
    guard let url = URL(string: uri), url.isFileURL,
          let source = CGImageSourceCreateWithURL(url as CFURL, nil),
          let original = CGImageSourceCreateImageAtIndex(source, 0, nil) else {
      return result(nil, nil, labels, lines, ["Unable to read the local image; use an accessible file:// URI."])
    }
    let properties = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any]
    let orientation = (properties?[kCGImagePropertyOrientation] as? NSNumber)?.int32Value ?? 1
    let ciContext = CIContext(options: nil)
    let oriented = CIImage(cgImage: original).oriented(forExifOrientation: orientation)
    guard let image = ciContext.createCGImage(oriented, from: oriented.extent) else {
      return result(nil, nil, labels, lines, ["Unable to decode the local image."])
    }

    if #available(iOS 17.0, *) {
      do {
        let handler = VNImageRequestHandler(cgImage: image, options: [:])
        let request = VNGenerateForegroundInstanceMaskRequest()
        try handler.perform([request])
        guard let observation = request.results?.first, !observation.allInstances.isEmpty else {
          throw AnalysisError.noForeground
        }
        let maskBuffer = try observation.generateScaledMaskForImage(forInstances: observation.allInstances, from: handler)
        let maskImage = CIImage(cvPixelBuffer: maskBuffer)
        guard let mask = ciContext.createCGImage(maskImage, from: maskImage.extent) else {
          throw AnalysisError.invalidMask
        }
        let output = try makeCutout(image: image, mask: mask)
        foregroundImage = output.image
        color = output.color
        if color == nil { warnings.append("Foreground color could not be estimated confidently.") }
        do {
          let file = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("wardrobe-\(UUID().uuidString).png")
          guard let destination = CGImageDestinationCreateWithURL(file as CFURL, UTType.png.identifier as CFString, 1, nil) else {
            throw AnalysisError.writeFailed
          }
          CGImageDestinationAddImage(destination, output.image, nil)
          guard CGImageDestinationFinalize(destination) else {
            try? FileManager.default.removeItem(at: file)
            throw AnalysisError.writeFailed
          }
          cutout = file.absoluteString
        } catch {
          warnings.append("Could not write the transparent cutout PNG.")
        }
      } catch {
        warnings.append("Foreground segmentation failed or found no subject; cutout and foreground color are unavailable.")
      }
    } else {
      warnings.append("Foreground segmentation requires iOS 17 or later; cutout and foreground color are unavailable.")
    }

    do {
      let request = VNClassifyImageRequest()
      try VNImageRequestHandler(cgImage: image, options: [:]).perform([request])
      labels = (request.results ?? []).map { ["text": $0.identifier, "confidence": Double($0.confidence)] }
    } catch {
      warnings.append("On-device image classification failed; category is unavailable.")
    }
    if let foregroundImage {
      do {
        let request = VNRecognizeTextRequest()
        request.recognitionLevel = .accurate
        request.usesLanguageCorrection = false
        try VNImageRequestHandler(cgImage: foregroundImage, options: [:]).perform([request])
        lines = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }
      } catch {
        warnings.append("On-device text recognition failed; brand is unavailable.")
      }
    } else {
      warnings.append("Brand detection requires a foreground cutout so background text is not mistaken for a label.")
    }
    return result(cutout, color, labels, lines, warnings)
  }

  private enum AnalysisError: Error {
    case noForeground, invalidMask, writeFailed
  }

  private func makeCutout(image: CGImage, mask: CGImage) throws -> (image: CGImage, color: String?) {
    let width = image.width
    let height = image.height
    guard mask.width == width, mask.height == height,
          let rgb = CGColorSpace(name: CGColorSpace.sRGB),
          let imageContext = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8,
                                       bytesPerRow: width * 4, space: rgb,
                                       bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue | CGBitmapInfo.byteOrder32Big.rawValue),
          let maskContext = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8,
                                      bytesPerRow: width, space: CGColorSpaceCreateDeviceGray(),
                                      bitmapInfo: CGImageAlphaInfo.none.rawValue) else {
      throw AnalysisError.invalidMask
    }
    let rect = CGRect(x: 0, y: 0, width: width, height: height)
    imageContext.draw(image, in: rect)
    maskContext.draw(mask, in: rect)
    guard let imageData = imageContext.data?.assumingMemoryBound(to: UInt8.self),
          let maskData = maskContext.data?.assumingMemoryBound(to: UInt8.self) else {
      throw AnalysisError.invalidMask
    }
    var counts: [String: Int] = [:]
    var foreground = 0
    let step = max(1, width * height / 100_000)
    for i in 0..<(width * height) {
      let offset = i * 4
      let alpha = imageData[offset + 3]
      if maskData[i] < 128 || alpha == 0 {
        imageData[offset] = 0
        imageData[offset + 1] = 0
        imageData[offset + 2] = 0
        imageData[offset + 3] = 0
      } else {
        foreground += 1
        if maskData[i] >= 204 && i % step == 0 && alpha >= 230 {
          let scale = 255.0 / Double(alpha)
          let name = basicColor(r: Double(imageData[offset]) * scale / 255,
                                g: Double(imageData[offset + 1]) * scale / 255,
                                b: Double(imageData[offset + 2]) * scale / 255)
          counts[name, default: 0] += 1
        }
      }
    }
    guard foreground > 0, let output = imageContext.makeImage() else { throw AnalysisError.noForeground }
    return (output, counts.max(by: { $0.value < $1.value })?.key)
  }

  private func basicColor(r: Double, g: Double, b: Double) -> String {
    let maxValue = max(r, g, b)
    let minValue = min(r, g, b)
    let delta = maxValue - minValue
    let saturation = maxValue == 0 ? 0 : delta / maxValue
    if maxValue < 0.18 { return "Black" }
    if saturation < 0.16 { return maxValue > 0.82 ? "White" : "Gray" }
    var hue = 0.0
    if delta > 0 {
      if maxValue == r { hue = 60 * ((g - b) / delta).truncatingRemainder(dividingBy: 6) }
      else if maxValue == g { hue = 60 * ((b - r) / delta + 2) }
      else { hue = 60 * ((r - g) / delta + 4) }
    }
    if hue < 0 { hue += 360 }
    if (hue < 20 && maxValue < 0.55) || (hue >= 20 && hue <= 45 && maxValue < 0.65) { return "Brown" }
    if hue < 15 || hue >= 345 { return "Red" }
    if hue < 45 { return "Orange" }
    if hue < 70 { return "Yellow" }
    if hue < 165 { return "Green" }
    if hue < 260 { return "Blue" }
    if hue < 290 { return "Purple" }
    return "Pink"
  }

  private func result(_ cutout: String?, _ color: String?, _ labels: [[String: Any]], _ text: [String], _ warnings: [String]) -> [String: Any] {
    return ["cutoutUri": cutout as Any? ?? NSNull(), "primaryColor": color as Any? ?? NSNull(),
            "labels": labels, "text": text, "warnings": warnings]
  }
}
