package fr.amory.libris.library.application

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.application.catalogue.ReaderReading
import fr.amory.libris.library.application.tag.Tag
import fr.amory.libris.library.application.wish.ReaderWish
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfName
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.bookshelf.MembershipRole.VIEWER
import fr.amory.libris.library.domain.copy.CopyId
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.Reading
import fr.amory.libris.library.domain.reading.ReadingId
import fr.amory.libris.library.domain.reading.ReadingState.FINISHED
import fr.amory.libris.library.domain.reading.ReadingState.READING
import fr.amory.libris.library.domain.tag.ReaderTags
import fr.amory.libris.library.domain.tag.ReaderTagsId
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.tag.TagNames
import fr.amory.libris.library.domain.wish.Wish
import fr.amory.libris.library.domain.wish.WishId
import fr.amory.libris.library.fixture.BookshelvesInMemory
import fr.amory.libris.library.fixture.ReaderTagsInMemory
import fr.amory.libris.library.fixture.ReadersInMemory
import fr.amory.libris.library.fixture.ReadingsInMemory
import fr.amory.libris.library.fixture.WishesInMemory
import fr.amory.libris.library.fixture.bookshelfOf
import fr.amory.libris.library.fixture.bookshelfOwnedBy
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import java.time.Instant

class ReadersViewOfTest {
  private val readings = ReadingsInMemory()
  private val readers = ReadersInMemory()
  private val readerTagsRepository = ReaderTagsInMemory()
  private val wishes = WishesInMemory()
  private val bookshelves = BookshelvesInMemory()
  private val readersViewOf = ReadersViewOf(readings, readers, readerTagsRepository, wishes, bookshelves)

  @Test
  fun `the reader's reading of the edition is theirs in the view`() {
    // Given
    val lea = ReaderId.new()
    val onePiece = EditionId.new()
    val reading = Reading(ReadingId.new(), lea, onePiece, READING, Rating(4), NOW, NOW)
    readings.insert(reading)

    // When
    val view = readersViewOf(lea, onePiece, ONE_COPY)

    // Then
    view shouldBe ReadersView(reading, emptyList(), emptyList(), null, emptyList())
  }

  @Test
  fun `another reader's reading of the edition is among the other readers' readings in the view`() {
    // Given
    val lea = ReaderId.new()
    val tom = readerNamed("tom", "Tom").also { readers.insert(it) }
    val onePiece = EditionId.new()
    readings.insert(Reading(ReadingId.new(), tom.id, onePiece, FINISHED, null, NOW, NOW))

    // When
    val view = readersViewOf(lea, onePiece, ONE_COPY)

    // Then
    view shouldBe ReadersView(
      null,
      listOf(ReaderReading(tom.id, "Tom", FINISHED, null)),
      emptyList(),
      null,
      emptyList(),
    )
  }

  @Test
  fun `the reader's own reading is not among the other readers'`() {
    // Given
    val lea = readerNamed("lea", "Léa").also { readers.insert(it) }
    val tom = readerNamed("tom", "Tom").also { readers.insert(it) }
    val onePiece = EditionId.new()
    val leasReading = Reading(ReadingId.new(), lea.id, onePiece, FINISHED, null, NOW, NOW)
    readings.insert(leasReading)
    readings.insert(Reading(ReadingId.new(), tom.id, onePiece, READING, null, NOW, NOW))

    // When
    val view = readersViewOf(lea.id, onePiece, ONE_COPY)

    // Then
    view shouldBe ReadersView(
      leasReading,
      listOf(ReaderReading(tom.id, "Tom", READING, null)),
      emptyList(),
      null,
      emptyList(),
    )
  }

  @Test
  fun `the tags of the edition are in the view, the reader's own marked theirs`() {
    // Given
    val lea = ReaderId.new()
    val tom = ReaderId.new()
    val onePiece = EditionId.new()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), lea, onePiece, namesOf("pirates"), NOW))
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), tom, onePiece, namesOf("aventure"), NOW))

    // When
    val view = readersViewOf(lea, onePiece, ONE_COPY)

    // Then
    view shouldBe ReadersView(
      null,
      emptyList(),
      listOf(Tag(TagName("pirates"), mine = true), Tag(TagName("aventure"), mine = false)),
      null,
      emptyList(),
    )
  }

  @Test
  fun `a name the reader and another reader put is in the view once, theirs`() {
    // Given
    val lea = ReaderId.new()
    val tom = ReaderId.new()
    val onePiece = EditionId.new()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), tom, onePiece, namesOf("manga"), NOW))
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), lea, onePiece, namesOf("manga"), NOW))

    // When
    val view = readersViewOf(lea, onePiece, ONE_COPY)

    // Then
    view shouldBe ReadersView(null, emptyList(), listOf(Tag(TagName("manga"), mine = true)), null, emptyList())
  }

  @Test
  fun `the reader's wish for the edition is theirs in the view`() {
    // Given
    val lea = ReaderId.new()
    val onePiece = EditionId.new()
    val wish = wishes.findOrInsert(Wish(WishId.new(), lea, onePiece, NOW))

    // When
    val view = readersViewOf(lea, onePiece, ONE_COPY)

    // Then
    view shouldBe ReadersView(null, emptyList(), emptyList(), wish, emptyList())
  }

  @Test
  fun `the wish of a reader who shares a bookshelf with the reader is in the view, with its reader`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val tom = readerNamed("tom", "Tom").also { readers.insert(it) }
    bookshelves.insert(sharedBy(Membership(lea.id, OWNER), Membership(tom.id, VIEWER)))
    val onePiece = EditionId.new()
    wishes.findOrInsert(Wish(WishId.new(), tom.id, onePiece, NOW))

    // When
    val view = readersViewOf(lea.id, onePiece, ONE_COPY)

    // Then
    view.wishes shouldBe listOf(ReaderWish(tom.id, "Tom", NOW))
  }

  @Test
  fun `the reader's own wish is not among the others'`() {
    // Given
    val lea = readerNamed("lea", "Léa").also { readers.insert(it) }
    val tom = readerNamed("tom", "Tom").also { readers.insert(it) }
    bookshelves.insert(sharedBy(Membership(lea.id, OWNER), Membership(tom.id, VIEWER)))
    val onePiece = EditionId.new()
    val leasWish = wishes.findOrInsert(Wish(WishId.new(), lea.id, onePiece, NOW))
    wishes.findOrInsert(Wish(WishId.new(), tom.id, onePiece, NOW))

    // When
    val view = readersViewOf(lea.id, onePiece, ONE_COPY)

    // Then
    view.wish shouldBe leasWish
    view.wishes shouldBe listOf(ReaderWish(tom.id, "Tom", NOW))
  }

  @Test
  fun `the wish of a reader who shares no bookshelf with the reader is not in the view`() {
    // Given
    val lea = readerNamed("lea", "Léa").also { bookshelves.insert(bookshelfOwnedBy(it)) }
    val sam = readerNamed("sam", "Sam").also { readers.insert(it) }
    bookshelves.insert(bookshelfOwnedBy(sam))
    val onePiece = EditionId.new()
    wishes.findOrInsert(Wish(WishId.new(), sam.id, onePiece, NOW))

    // When
    val view = readersViewOf(lea.id, onePiece, ONE_COPY)

    // Then
    view.wishes.shouldBeEmpty()
  }

  @Test
  fun `two guests of a third reader's bookshelf see each other's wishes`() {
    // Given
    val lea = readerNamed("lea", "Léa")
    val tom = readerNamed("tom", "Tom").also { readers.insert(it) }
    val juliette = readerNamed("juliette", "Juliette")
    bookshelves.insert(
      sharedBy(Membership(juliette.id, OWNER), Membership(lea.id, VIEWER), Membership(tom.id, VIEWER)),
    )
    val onePiece = EditionId.new()
    wishes.findOrInsert(Wish(WishId.new(), tom.id, onePiece, NOW))

    // When
    val view = readersViewOf(lea.id, onePiece, ONE_COPY)

    // Then
    view.wishes shouldBe listOf(ReaderWish(tom.id, "Tom", NOW))
  }

  @Test
  fun `with no copy of the reader's, the view is their wish and the others', no reading and no tag`() {
    // Given
    val lea = ReaderId.new()
    val tom = readerNamed("tom", "Tom").also { readers.insert(it) }
    bookshelves.insert(sharedBy(Membership(lea, OWNER), Membership(tom.id, VIEWER)))
    val onePiece = EditionId.new()
    readings.insert(Reading(ReadingId.new(), lea, onePiece, READING, Rating(4), NOW, NOW))
    readings.insert(Reading(ReadingId.new(), tom.id, onePiece, FINISHED, null, NOW, NOW))
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), lea, onePiece, namesOf("pirates"), NOW))
    val wish = wishes.findOrInsert(Wish(WishId.new(), lea, onePiece, NOW))
    wishes.findOrInsert(Wish(WishId.new(), tom.id, onePiece, NOW))

    // When
    val view = readersViewOf(lea, onePiece, readersCopies = emptyList())

    // Then
    view shouldBe ReadersView(null, emptyList(), emptyList(), wish, listOf(ReaderWish(tom.id, "Tom", NOW)))
  }

  private fun namesOf(name: String): TagNames =
    TagNames.of(listOf(TagName(name))).shouldNotBeNull()

  private fun sharedBy(vararg memberships: Membership): Bookshelf =
    bookshelfOf(BookshelfId.new(), BookshelfName("Salon"), memberships.toList())
}

private val NOW = Instant.parse("2026-12-20T10:00:00Z")

private val ONE_COPY = listOf(
  CopyOnBookshelf(CopyId.new(), ReaderBookshelf(BookshelfId.new(), "Bibliothèque de Léa", OWNER)),
)
