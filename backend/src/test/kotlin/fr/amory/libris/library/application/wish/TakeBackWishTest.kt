package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.wish.Wish
import fr.amory.libris.library.domain.wish.WishId
import fr.amory.libris.library.fixture.WishesInMemory
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import java.time.Instant

class TakeBackWishTest {
  private val wishes = WishesInMemory()
  private val takeBackWish = TakeBackWish(wishes)

  @Test
  fun `the reader's wish for the edition goes, another reader's and their wish for another edition stay`() {
    // Given
    val sams = Wish(WishId.new(), SAM.id, ROMANCE_DAWN, WISHED_AT)
    val leasForAsterix = Wish(WishId.new(), LEA.id, ASTERIX_LE_GAULOIS, WISHED_AT)
    wishes.findOrInsert(sams)
    wishes.findOrInsert(leasForAsterix)
    wishes.findOrInsert(Wish(WishId.new(), LEA.id, ROMANCE_DAWN, WISHED_AT))

    // When
    takeBackWish(LEA.id, ROMANCE_DAWN)

    // Then
    wishes.stored shouldBe listOf(sams, leasForAsterix)
  }

  @Test
  fun `a wish that is not there is taken back without error, another reader's stays`() {
    // Given
    val sams = Wish(WishId.new(), SAM.id, ROMANCE_DAWN, WISHED_AT)
    wishes.findOrInsert(sams)

    // When
    takeBackWish(LEA.id, ROMANCE_DAWN)

    // Then
    wishes.stored shouldBe listOf(sams)
  }
}

private val SAM = readerNamed("sam", "Sam")

private val ROMANCE_DAWN = EditionId.new()

private val WISHED_AT = Instant.parse("2026-12-28T18:04:11Z")

private val LEA = readerNamed("lea", "Léa")

private val ASTERIX_LE_GAULOIS = EditionId.new()
