Pod::Spec.new do |s|
  s.name = 'WardrobeVision'
  s.version = '1.0.0'
  s.summary = 'On-device wardrobe photo analysis'
  s.description = 'On-device Vision segmentation, classification, and text recognition.'
  s.license = { :type => 'MIT' }
  s.author = 'VASTRAA'
  s.homepage = 'https://github.com/Bhonandh/vastraa'
  s.source = { :git => 'https://github.com/Bhonandh/vastraa.git' }
  s.platforms = { :ios => '16.4' }
  s.swift_version = '5.9'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.frameworks = 'Vision', 'CoreImage', 'ImageIO'
  s.source_files = '**/*.{h,m,swift}'
end
