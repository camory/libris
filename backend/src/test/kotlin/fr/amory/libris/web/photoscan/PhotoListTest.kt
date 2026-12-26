package fr.amory.libris.web.photoscan

import fr.amory.libris.web.photoscan.PhotoList.Photos
import fr.amory.libris.web.photoscan.PhotoList.Refused
import fr.amory.libris.web.problem.ValidationErrorResponse
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeInstanceOf
import org.junit.jupiter.api.Test
import org.springframework.mock.web.MockMultipartFile

class PhotoListTest {
  @Test
  fun `four photos are a list of their contents`() {
    // Given
    val parts = (1..4).map { photo("photo $it") }

    // When / Then
    PhotoList.of(parts).shouldBeInstanceOf<Photos>().photos.map { String(it) } shouldBe
      listOf("photo 1", "photo 2", "photo 3", "photo 4")
  }

  @Test
  fun `five photos are too many`() {
    // Given
    val parts = (1..5).map { photo("photo $it") }

    // When / Then
    PhotoList.of(parts) shouldBe Refused(ValidationErrorResponse(field = "photos", code = "too-many-photos"))
  }

  private fun photo(content: String) =
    MockMultipartFile("photos", "photo.jpg", "image/jpeg", content.toByteArray())
}
