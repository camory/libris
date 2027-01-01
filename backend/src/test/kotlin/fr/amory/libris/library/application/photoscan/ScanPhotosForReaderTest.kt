package fr.amory.libris.library.application.photoscan

import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.Held
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.Scanned
import fr.amory.libris.bibliography.application.photoscan.ScanPhotos
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.fixture.CoverLookupAnswering
import fr.amory.libris.bibliography.fixture.EditionsInMemory
import fr.amory.libris.bibliography.fixture.MURENA_14_SCANNED
import fr.amory.libris.bibliography.fixture.PhotoScanServiceAnswering
import fr.amory.libris.bibliography.fixture.SeriesInMemory
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.library.application.CopyOnBookshelf
import fr.amory.libris.library.application.ReaderBookshelf
import fr.amory.libris.library.application.ReadersView
import fr.amory.libris.library.application.ReadersViewOf
import fr.amory.libris.library.application.catalogue.ReaderReading
import fr.amory.libris.library.application.tag.Tag
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfName
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.bookshelf.MembershipRole.VIEWER
import fr.amory.libris.library.domain.copy.Copy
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
import fr.amory.libris.library.fixture.CopiesInMemory
import fr.amory.libris.library.fixture.ReaderTagsInMemory
import fr.amory.libris.library.fixture.ReadersInMemory
import fr.amory.libris.library.fixture.ReadingsInMemory
import fr.amory.libris.library.fixture.WishesInMemory
import fr.amory.libris.library.fixture.bookshelfOf
import fr.amory.libris.library.fixture.copyOn
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeInstanceOf
import org.junit.jupiter.api.Test

class ScanPhotosForReaderTest {
  private val lea = ReaderId.new()
  private val editions = EditionsInMemory()
  private val copies = CopiesInMemory()
  private val bookshelves = BookshelvesInMemory()
  private val readings = ReadingsInMemory()
  private val readers = ReadersInMemory()
  private val readerTagsRepository = ReaderTagsInMemory()
  private val wishes = WishesInMemory()
  private val now = MutableClock().instant()
  private val scanPhotosForReader = ScanPhotosForReader(
    ScanPhotos(PhotoScanServiceAnswering(MURENA_14_SCANNED), editions, SeriesInMemory(), CoverLookupAnswering(null)),
    copies,
    bookshelves,
    ReadersViewOf(readings, readers, readerTagsRepository, wishes, bookshelves),
  )

  @Test
  fun `the copies on the reader's bookshelves come with the held edition, with the name of their bookshelf`() {
    // Given
    editions.insert(MURENA_14)
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER))
    val salon = bookshelfOf("Salon", Membership(ReaderId.new(), OWNER), Membership(lea, VIEWER))
    val inTheSalon = copyOf(MURENA_14, salon)
    val onLeasBookshelf = copyOf(MURENA_14, leasBookshelf)

    // When
    val result = scanPhotosForReader(lea, listOf(A_PHOTO))

    // Then
    result.copies shouldContainExactlyInAnyOrder listOf(
      CopyOnBookshelf(onLeasBookshelf.id, ReaderBookshelf(leasBookshelf.id, "Bibliothèque de Léa", OWNER)),
      CopyOnBookshelf(inTheSalon.id, ReaderBookshelf(salon.id, "Salon", VIEWER)),
    )
  }

  @Test
  fun `the reader's view of a held edition on their bookshelf comes with it`() {
    // Given
    editions.insert(MURENA_14)
    val tom = readerNamed("tom", "Tom").also { readers.insert(it) }
    copyOf(MURENA_14, bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER)))
    val leasReading = Reading(ReadingId.new(), lea, MURENA_14.id, READING, Rating(4), now, now)
    readings.insert(leasReading)
    readings.insert(Reading(ReadingId.new(), tom.id, MURENA_14.id, FINISHED, null, now, now))
    val names = TagNames.of(listOf(PIRATES_TAG)).shouldNotBeNull()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), tom.id, MURENA_14.id, names, now))

    // When
    val result = scanPhotosForReader(lea, listOf(A_PHOTO))

    // Then
    result.readersView shouldBe ReadersView(
      leasReading,
      listOf(ReaderReading(tom.id, "Tom", FINISHED, null)),
      listOf(Tag(PIRATES_TAG, mine = false)),
      null,
      emptyList(),
    )
  }

  @Test
  fun `a held edition on no bookshelf the reader belongs to is answered with no copy, no reading and no tag`() {
    // Given
    editions.insert(MURENA_14)
    val juliette = readerNamed("juliette", "Juliette").also { readers.insert(it) }
    copyOf(MURENA_14, bookshelfOf("Bibliothèque de Juliette", Membership(juliette.id, OWNER)))
    readings.insert(Reading(ReadingId.new(), lea, MURENA_14.id, FINISHED, null, now, now))
    val names = TagNames.of(listOf(PIRATES_TAG)).shouldNotBeNull()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), juliette.id, MURENA_14.id, names, now))

    // When
    val result = scanPhotosForReader(lea, listOf(A_PHOTO))

    // Then
    result.answer.shouldBeInstanceOf<Held>().heldPreview.id shouldBe MURENA_14.id
    result.copies shouldBe emptyList()
    result.readersView shouldBe ReadersView(null, emptyList(), emptyList(), null, emptyList())
  }

  @Test
  fun `a held edition the reader wishes and has no copy of is answered with no copy and their wish`() {
    // Given
    editions.insert(MURENA_14)
    val leasWish = wishes.findOrInsert(Wish(WishId.new(), lea, MURENA_14.id, now))

    // When
    val result = scanPhotosForReader(lea, listOf(A_PHOTO))

    // Then
    result.copies shouldBe emptyList()
    result.readersView shouldBe ReadersView(null, emptyList(), emptyList(), leasWish, emptyList())
  }

  @Test
  fun `photos of an ISBN Libris does not hold are answered as scanned, with no copy`() {
    // When
    val result = scanPhotosForReader(lea, listOf(A_PHOTO))

    // Then
    result shouldBe PhotoScan(
      Scanned(MURENA_14_SCANNED, null),
      emptyList(),
      ReadersView(null, emptyList(), emptyList(), null, emptyList()),
    )
  }

  private fun bookshelfOf(name: String, vararg memberships: Membership): Bookshelf =
    bookshelfOf(BookshelfId.new(), BookshelfName(name), memberships.toList()).also { bookshelves.insert(it) }

  private fun copyOf(edition: Edition, bookshelf: Bookshelf): Copy =
    copyOn(bookshelf, edition.id).also { copies.insert(it) }
}

private val MURENA_14 = Edition(
  id = EditionId.new(),
  isbn = isbnOf("9782505145516"),
  kind = BD,
  title = "Murena, tome 14",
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

private val A_PHOTO = "FFD8FF".hexToByteArray() + "a photo".toByteArray()

private val PIRATES_TAG = TagName("pirates")
