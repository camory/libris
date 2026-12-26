package fr.amory.libris.bibliography.domain

import fr.amory.libris.bibliography.domain.ContributionRole.TRANSLATOR
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class ContributionRoleTest {
  @Test
  fun `a role is read by its name`() {
    ContributionRole.of("TRANSLATOR") shouldBe TRANSLATOR
  }

  @Test
  fun `a text that names no role is none`() {
    ContributionRole.of("INKER") shouldBe null
  }
}
