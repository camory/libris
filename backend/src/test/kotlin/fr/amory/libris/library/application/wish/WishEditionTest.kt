package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.fixture.EditionsInMemory
import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.library.application.wish.WishEditionResult.NoSuchEdition
import fr.amory.libris.library.application.wish.WishEditionResult.Wished
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.wish.Wish
import fr.amory.libris.library.fixture.WishesInMemory
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import kotlin.time.Duration.Companion.days

class WishEditionTest {
  private val editions = EditionsInMemory()
  private val wishes = WishesInMemory()
  private val clock = MutableClock()
  private val wishEdition = WishEdition(editions, wishes, clock)

  @Test
  fun `a held edition is wished by the reader, now`() {
    // Given
    editions.insert(ROMANCE_DAWN)

    // When
    val result = wishEdition(LEA, ROMANCE_DAWN.id)

    // Then
    val wish = wishes.stored.single()
    wish shouldBe Wish(wish.id, LEA, ROMANCE_DAWN.id, clock.instant())
    result shouldBe Wished(wish)
  }

  @Test
  fun `an edition wished yesterday and wished again keeps yesterday's wish`() {
    // Given
    editions.insert(ROMANCE_DAWN)
    wishEdition(LEA, ROMANCE_DAWN.id)
    val yesterdays = wishes.stored.single()
    clock.advance(1.days)

    // When
    val result = wishEdition(LEA, ROMANCE_DAWN.id)

    // Then
    result shouldBe Wished(yesterdays)
    wishes.stored shouldBe listOf(yesterdays)
  }

  @Test
  fun `an edition Libris does not hold is not wished`() {
    // When
    val result = wishEdition(LEA, ROMANCE_DAWN.id)

    // Then
    result shouldBe NoSuchEdition
    wishes.stored.shouldBeEmpty()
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
