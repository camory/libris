package fr.amory.libris.library.application.photoscan

import fr.amory.libris.bibliography.application.photoscan.ScanPhotos
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.fixture.EditionsInMemory
import fr.amory.libris.bibliography.fixture.MURENA_14_SCANNED
import fr.amory.libris.bibliography.fixture.PhotoScanServiceAnswering
import fr.amory.libris.bibliography.fixture.SeriesInMemory
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.library.application.CopyOnBookshelf
import fr.amory.libris.library.application.ReaderBookshelf
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfName
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.bookshelf.MembershipRole.VIEWER
import fr.amory.libris.library.domain.copy.Copy
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.fixture.BookshelvesInMemory
import fr.amory.libris.library.fixture.CopiesInMemory
import fr.amory.libris.library.fixture.bookshelfOf
import fr.amory.libris.library.fixture.copyOn
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import org.junit.jupiter.api.Test

class ScanPhotosForReaderTest {
  private val lea = ReaderId.new()
  private val editions = EditionsInMemory()
  private val copies = CopiesInMemory()
  private val bookshelves = BookshelvesInMemory()
  private val scanPhotosForReader = ScanPhotosForReader(
    ScanPhotos(PhotoScanServiceAnswering(MURENA_14_SCANNED), editions, SeriesInMemory()),
    copies,
    bookshelves,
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
