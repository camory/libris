package fr.amory.libris.web.photoscan

import org.springframework.web.multipart.MultipartFile

sealed interface PhotoList {
  data class Photos(val photos: List<ByteArray>) : PhotoList

  companion object {
    fun of(parts: List<MultipartFile>): PhotoList =
      Photos(parts.map { it.bytes })
  }
}
