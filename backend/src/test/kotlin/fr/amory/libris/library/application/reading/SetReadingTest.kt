package fr.amory.libris.library.application.reading

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.library.application.reading.SetReadingResult.Forgotten
import fr.amory.libris.library.application.reading.SetReadingResult.Kept
import fr.amory.libris.library.application.reading.SetReadingResult.NoSuchEdition
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfName
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.Reading
import fr.amory.libris.library.domain.reading.ReadingState.FINISHED
import fr.amory.libris.library.domain.reading.ReadingState.READING
import fr.amory.libris.library.fixture.BookshelvesInMemory
import fr.amory.libris.library.fixture.CopiesInMemory
import fr.amory.libris.library.fixture.ReadingsInMemory
import fr.amory.libris.library.fixture.bookshelfOf
import fr.amory.libris.library.fixture.copyOn
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import java.time.Instant
import kotlin.time.Duration.Companion.days

class SetReadingTest {
  private val bookshelves = BookshelvesInMemory()
  private val copies = CopiesInMemory()
  private val readings = ReadingsInMemory()
  private val clock = MutableClock()
  private val setReading = SetReading(bookshelves, copies, readings, clock)

  @Test
  fun `a first set stores the reader's reading, created at the clock's instant`() {
    // Given
    val leasBookshelf = bookshelfOf(Membership(LEA, OWNER))
    copies.insert(copyOn(leasBookshelf, ROMANCE_DAWN))

    // When
    val result = setReading(LEA, ROMANCE_DAWN, READING, Rating(4))

    // Then
    val reading = readings.stored.single()
    result shouldBe Kept(reading)
    reading.readerId shouldBe LEA
    reading.editionId shouldBe ROMANCE_DAWN
    reading.state shouldBe READING
    reading.rating shouldBe Rating(4)
    reading.createdAt shouldBe Instant.parse("2026-09-30T08:00:00Z")
  }

  @Test
  fun `a first set stores the reading with its state set at the clock's instant`() {
    // Given
    val leasBookshelf = bookshelfOf(Membership(LEA, OWNER))
    copies.insert(copyOn(leasBookshelf, ROMANCE_DAWN))

    // When
    setReading(LEA, ROMANCE_DAWN, READING, null)

    // Then
    readings.stored.single().stateSetAt shouldBe Instant.parse("2026-09-30T08:00:00Z")
  }

  @Test
  fun `a later set changes the reading, keeping its id and creation instant, its state set at the clock's instant`() {
    // Given
    val leasBookshelf = bookshelfOf(Membership(LEA, OWNER))
    copies.insert(copyOn(leasBookshelf, ROMANCE_DAWN))
    setReading(LEA, ROMANCE_DAWN, READING, Rating(4))
    val first = readings.stored.single()
    clock.advance(2.days)

    // When
    val result = setReading(LEA, ROMANCE_DAWN, FINISHED, Rating(5))

    // Then
    val createdAt = Instant.parse("2026-09-30T08:00:00Z")
    val stateSetAt = Instant.parse("2026-10-02T08:00:00Z")
    val changed = Reading(first.id, LEA, ROMANCE_DAWN, FINISHED, Rating(5), createdAt, stateSetAt)
    result shouldBe Kept(changed)
    readings.stored shouldBe listOf(changed)
  }

  @Test
  fun `a set of neither a state nor a rating, with no reading stored, answers forgotten and stores nothing`() {
    // Given
    val leasBookshelf = bookshelfOf(Membership(LEA, OWNER))
    copies.insert(copyOn(leasBookshelf, ROMANCE_DAWN))

    // When
    val result = setReading(LEA, ROMANCE_DAWN, null, null)

    // Then
    result shouldBe Forgotten
    readings.stored shouldBe emptyList()
  }

  @Test
  fun `a set of neither a state nor a rating forgets the reader's reading`() {
    // Given
    val leasBookshelf = bookshelfOf(Membership(LEA, OWNER))
    copies.insert(copyOn(leasBookshelf, ROMANCE_DAWN))
    setReading(LEA, ROMANCE_DAWN, READING, Rating(3))

    // When
    val result = setReading(LEA, ROMANCE_DAWN, null, null)

    // Then
    result shouldBe Forgotten
    readings.stored shouldBe emptyList()
  }

  @Test
  fun `an edition only on a bookshelf the reader does not belong to stores nothing`() {
    // Given
    val samsBookshelf = bookshelfOf(Membership(SAM, OWNER))
    copies.insert(copyOn(samsBookshelf, ROMANCE_DAWN))

    // When
    val result = setReading(LEA, ROMANCE_DAWN, READING, Rating(4))

    // Then
    result shouldBe NoSuchEdition
    readings.stored shouldBe emptyList()
  }

  @Test
  fun `a set of neither on an edition only on a bookshelf the reader does not belong to answers no such edition`() {
    // Given
    val samsBookshelf = bookshelfOf(Membership(SAM, OWNER))
    copies.insert(copyOn(samsBookshelf, ROMANCE_DAWN))

    // When
    val result = setReading(LEA, ROMANCE_DAWN, null, null)

    // Then
    result shouldBe NoSuchEdition
  }

  private fun bookshelfOf(vararg memberships: Membership): Bookshelf =
    bookshelfOf(BookshelfId.new(), BookshelfName("Bibliothèque"), memberships.toList()).also { bookshelves.insert(it) }
}

private val LEA = ReaderId.new()

private val ROMANCE_DAWN = EditionId.new()

private val SAM = ReaderId.new()
