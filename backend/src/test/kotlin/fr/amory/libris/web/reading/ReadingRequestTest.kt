package fr.amory.libris.web.reading

import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.ReadingState.READING
import fr.amory.libris.web.reading.ReadingValidation.Accepted
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class ReadingRequestTest {
  @Test
  fun `a reading in progress of four stars is accepted`() {
    ReadingRequest(state = "READING", rating = 4).validate() shouldBe Accepted(READING, Rating(4))
  }
}
