package fr.amory.libris.web.photoscan

import fr.amory.libris.web.problem.ValidationErrorResponse
import org.springframework.web.multipart.MultipartFile

sealed interface PhotoList {
  data class Photos(val photos: List<ByteArray>) : PhotoList

  data class Refused(val error: ValidationErrorResponse) : PhotoList

  companion object {
    private const val MOST_PHOTOS = 4

    fun of(parts: List<MultipartFile>): PhotoList =
      if (parts.size > MOST_PHOTOS) refused("too-many-photos") else Photos(parts.map { it.bytes })

    private fun refused(code: String): PhotoList =
      Refused(ValidationErrorResponse(field = "photos", code = code))
  }
}
