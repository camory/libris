package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.library.application.wish.WishEditionResult.Wished
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.wish.Wish
import fr.amory.libris.library.fixture.WishesInMemory
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test

class WishEditionTest {
  private val wishes = WishesInMemory()
  private val clock = MutableClock()
  private val wishEdition = WishEdition(wishes, clock)

  @Test
  fun `a held edition is wished by the reader, now`() {
    // When
    val result = wishEdition(LEA, ROMANCE_DAWN.id)

    // Then
    val wish = wishes.stored.single()
    wish shouldBe Wish(wish.id, LEA, ROMANCE_DAWN.id, clock.instant())
    result shouldBe Wished(wish)
  }
}

private val ROMANCE_DAWN = Edition(
  id = EditionId.new(),
  isbn = null,
  kind = MANGA,
  title = "Romance dawn",
  subtitle = null,
  contributions = Contributions.of(emptyList()),
  seriesVolume = null,
  collection = null,
  publisher = null,
  publicationYear = null,
  language = null,
  pageCount = null,
  summary = null,
  coverName = null,
)

private val LEA = ReaderId.new()
