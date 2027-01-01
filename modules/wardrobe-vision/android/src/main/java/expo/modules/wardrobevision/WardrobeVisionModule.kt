package expo.modules.wardrobevision

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import android.graphics.Matrix
import android.net.Uri
import androidx.exifinterface.media.ExifInterface
import com.google.android.gms.common.moduleinstall.ModuleInstall
import com.google.android.gms.common.moduleinstall.ModuleInstallRequest
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.common.MlKit
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.label.ImageLabeling
import com.google.mlkit.vision.label.defaults.ImageLabelerOptions
import com.google.mlkit.vision.segmentation.subject.SubjectSegmentation
import com.google.mlkit.vision.segmentation.subject.SubjectSegmenterOptions
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.util.UUID
import java.util.concurrent.TimeUnit

class WardrobeVisionModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("WardrobeVision")
    AsyncFunction("analyzeAsync") { uri: String ->
      try {
        analyze(uri)
      } catch (t: Throwable) {
        result(null, null, emptyList(), emptyList(), listOf("Analysis crashed: $t AT " + t.stackTrace.take(8).joinToString(" < ") { "${it.className}.${it.methodName}:${it.lineNumber}" }))
      }
    }
  }

  private fun analyze(value: String): Map<String, Any?> {
    val warnings = mutableListOf<String>()
    val labels = mutableListOf<Map<String, Any>>()
    val text = mutableListOf<String>()
    var cutoutUri: String? = null
    var primaryColor: String? = null
    var foregroundBitmap: Bitmap? = null
    val context = appContext.reactContext
    if (context == null) {
      return result(null, null, labels, text, listOf("Android application context is unavailable."))
    }
    val bitmap = try {
      val uri = Uri.parse(value)
      require(uri.scheme == "file" || uri.scheme == "content")
      val resolver = context.contentResolver
      val orientation = resolver.openInputStream(uri)?.use {
        ExifInterface(it).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL)
      } ?: error("Cannot open image")
      val decoded = resolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it) }
        ?: error("Cannot decode image")
      val matrix = Matrix()
      when (orientation) {
        ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> matrix.setScale(-1f, 1f)
        ExifInterface.ORIENTATION_ROTATE_180 -> matrix.setRotate(180f)
        ExifInterface.ORIENTATION_FLIP_VERTICAL -> matrix.setScale(1f, -1f)
        ExifInterface.ORIENTATION_TRANSPOSE -> { matrix.setRotate(90f); matrix.postScale(-1f, 1f) }
        ExifInterface.ORIENTATION_ROTATE_90 -> matrix.setRotate(90f)
        ExifInterface.ORIENTATION_TRANSVERSE -> { matrix.setRotate(-90f); matrix.postScale(-1f, 1f) }
        ExifInterface.ORIENTATION_ROTATE_270 -> matrix.setRotate(-90f)
      }
      val upright = if (matrix.isIdentity) decoded else Bitmap.createBitmap(decoded, 0, 0, decoded.width, decoded.height, matrix, false)
      // Large photos can run a phone out of memory.
      val scale = 1600f / maxOf(upright.width, upright.height)
      if (scale >= 1f) upright
      else Bitmap.createScaledBitmap(upright, (upright.width * scale).toInt(), (upright.height * scale).toInt(), true)
    } catch (_: Exception) {
      return result(null, null, labels, text, listOf("Unable to read the local image; use an accessible file:// or content:// URI."))
    }
    try { MlKit.initialize(context) } catch (_: Exception) { /* already started */ }
    val image = InputImage.fromBitmap(bitmap, 0)

    try {
      val options = SubjectSegmenterOptions.Builder().enableForegroundConfidenceMask().build()
      val segmenter = SubjectSegmentation.getClient(options)
      try {
        // Ask Google Play services for the model; sideloaded apps do not get it automatically.
        val installer = ModuleInstall.getClient(context)
        fun modelReady() = Tasks.await(installer.areModulesAvailable(segmenter), 15, TimeUnit.SECONDS).areModulesAvailable()
        if (!modelReady()) {
          val request = ModuleInstallRequest.newBuilder().addApi(segmenter).build()
          Tasks.await(installer.installModules(request), 30, TimeUnit.SECONDS)
          var waited = 0
          while (!modelReady()) {
            check(waited < 60) { "The model is still downloading. Stay online and try again shortly." }
            Thread.sleep(2000)
            waited += 2
          }
        }
        val mask = Tasks.await(segmenter.process(image), 45, TimeUnit.SECONDS).foregroundConfidenceMask
          ?: error("No foreground mask")
        val size = bitmap.width * bitmap.height
        if (mask.capacity() < size) error("Incomplete foreground mask")
        val pixels = IntArray(size)
        bitmap.getPixels(pixels, 0, bitmap.width, 0, 0, bitmap.width, bitmap.height)
        val counts = mutableMapOf<String, Int>()
        var foreground = 0
        val step = maxOf(1, size / 100000)
        for (i in pixels.indices) {
          val confidence = mask.get(i)
          if (confidence < 0.5f || Color.alpha(pixels[i]) == 0) {
            pixels[i] = pixels[i] and 0x00ffffff
          } else {
            foreground++
            if (confidence >= 0.8f && i % step == 0 && Color.alpha(pixels[i]) >= 230) {
              val name = basicColor(pixels[i])
              counts[name] = (counts[name] ?: 0) + 1
            }
          }
        }
        if (foreground == 0) {
          warnings.add("Segmentation found no foreground; cutout and foreground color are unavailable. If this is the first use, the Google Play services model may still be downloading.")
        } else {
          primaryColor = counts.maxByOrNull { it.value }?.key
          if (primaryColor == null) warnings.add("Foreground color could not be estimated confidently.")
          try {
            val output = Bitmap.createBitmap(pixels, bitmap.width, bitmap.height, Bitmap.Config.ARGB_8888)
            foregroundBitmap = output
            val file = File(context.cacheDir, "wardrobe-${UUID.randomUUID()}.png")
            try {
              file.outputStream().use { check(output.compress(Bitmap.CompressFormat.PNG, 100, it)) }
              cutoutUri = Uri.fromFile(file).toString()
            } catch (e: Exception) {
              file.delete()
              throw e
            }
          } catch (_: Exception) {
            warnings.add("Could not write the transparent cutout PNG.")
          }
        }
      } finally {
        segmenter.close()
      }
    } catch (e: Exception) {
      warnings.add("Background removal failed: ${e.message ?: e.javaClass.simpleName}")
    }

    try {
      val labeler = ImageLabeling.getClient(ImageLabelerOptions.DEFAULT_OPTIONS)
      try {
        val detected = Tasks.await(labeler.process(image), 45, TimeUnit.SECONDS)
        labels.addAll(detected.map { mapOf("text" to it.text, "confidence" to it.confidence.toDouble()) })
      } finally {
        labeler.close()
      }
    } catch (_: Exception) {
      warnings.add("On-device image classification failed; category is unavailable.")
    }
    if (foregroundBitmap != null) {
      try {
        val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
        try {
          val foreground = InputImage.fromBitmap(foregroundBitmap, 0)
          val detected = Tasks.await(recognizer.process(foreground), 45, TimeUnit.SECONDS)
          text.addAll(detected.textBlocks.flatMap { block -> block.lines.map { it.text } })
        } finally {
          recognizer.close()
        }
      } catch (_: Exception) {
        warnings.add("On-device text recognition failed; brand is unavailable.")
      } finally {
        foregroundBitmap.recycle()
      }
    } else {
      warnings.add("Brand detection requires a foreground cutout so background text is not mistaken for a label.")
    }
    return result(cutoutUri, primaryColor, labels, text, warnings)
  }

  private fun result(cutout: String?, color: String?, labels: List<Map<String, Any>>, text: List<String>, warnings: List<String>): Map<String, Any?> =
    mapOf("cutoutUri" to cutout, "primaryColor" to color, "labels" to labels, "text" to text, "warnings" to warnings)

  private fun basicColor(pixel: Int): String {
    val hsv = FloatArray(3)
    Color.colorToHSV(pixel, hsv)
    val h = hsv[0]
    val s = hsv[1]
    val v = hsv[2]
    if (v < 0.18f) return "Black"
    if (s < 0.16f) return if (v > 0.82f) "White" else "Gray"
    if (h < 20f && v < 0.55f || h in 20f..45f && v < 0.65f) return "Brown"
    return when {
      h < 15f || h >= 345f -> "Red"
      h < 45f -> "Orange"
      h < 70f -> "Yellow"
      h < 165f -> "Green"
      h < 260f -> "Blue"
      h < 290f -> "Purple"
      else -> "Pink"
    }
  }
}
