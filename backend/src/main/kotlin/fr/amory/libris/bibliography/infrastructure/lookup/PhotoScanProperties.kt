package fr.amory.libris.bibliography.infrastructure.lookup

import org.springframework.boot.context.properties.ConfigurationProperties
import java.time.Duration

@ConfigurationProperties("libris.photo-scan")
data class PhotoScanProperties(
  val key: String,
  val model: String,
  val url: String,
  val timeout: Duration)
