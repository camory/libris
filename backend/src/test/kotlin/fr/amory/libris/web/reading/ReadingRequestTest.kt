package fr.amory.libris.web.reading

import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.ReadingState.READING
import fr.amory.libris.web.reading.ReadingValidation.Accepted
import fr.amory.libris.web.reading.ReadingValidation.Refused
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeInstanceOf
import org.junit.jupiter.api.Test

class ReadingRequestTest {
  @Test
  fun `a reading in progress of four stars is accepted`() {
    ReadingRequest(state = "READING", rating = 4).validate() shouldBe Accepted(READING, Rating(4))
  }

  @Test
  fun `a reading of six stars is refused`() {
    ReadingRequest(state = "READING", rating = 6).validate()
      .shouldBeInstanceOf<Refused>().errors.map { it.field } shouldBe listOf("rating")
  }

  @Test
  fun `a state Libris does not know is refused`() {
    ReadingRequest(state = "DEVOURED", rating = 4).validate()
      .shouldBeInstanceOf<Refused>().errors.map { it.field } shouldBe listOf("state")
  }
}
