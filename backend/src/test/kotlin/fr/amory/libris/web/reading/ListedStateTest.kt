package fr.amory.libris.web.reading

import fr.amory.libris.library.domain.reading.ReadingState.READING
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class ListedStateTest {
  @Test
  fun `the readings in progress are listed`() {
    listedStateOf("READING") shouldBe READING
  }

  @Test
  fun `the readings finished are not listed`() {
    listedStateOf("FINISHED") shouldBe null
  }

  @Test
  fun `no state lists nothing`() {
    listedStateOf(null) shouldBe null
  }
}
