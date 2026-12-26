package fr.amory.libris.bibliography.infrastructure.lookup

import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties("libris.photo-scan")
data class PhotoScanProperties(val key: String)
