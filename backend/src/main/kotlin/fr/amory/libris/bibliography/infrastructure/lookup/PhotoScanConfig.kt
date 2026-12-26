package fr.amory.libris.bibliography.infrastructure.lookup

import fr.amory.libris.bibliography.domain.photoscan.PhotoScanService
import org.springframework.boot.context.properties.EnableConfigurationProperties
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration
@EnableConfigurationProperties(PhotoScanProperties::class)
class PhotoScanConfig {
  @Bean
  fun anthropicPhotoScanService(photoScan: PhotoScanProperties): PhotoScanService? =
    if (photoScan.key.isEmpty()) {
      null
    } else {
      AnthropicPhotoScanService(photoScan.url, photoScan.key, photoScan.model, photoScan.timeout)
    }
}
