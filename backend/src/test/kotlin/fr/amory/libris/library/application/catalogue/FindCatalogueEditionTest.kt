package fr.amory.libris.library.application.catalogue

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesVolume
import fr.amory.libris.bibliography.fixture.EditionsInMemory
import fr.amory.libris.bibliography.fixture.SeriesInMemory
import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.library.application.CopyOnBookshelf
import fr.amory.libris.library.application.ReaderBookshelf
import fr.amory.libris.library.application.ReadersView
import fr.amory.libris.library.application.ReadersViewOf
import fr.amory.libris.library.application.catalogue.FindCatalogueEditionResult.Found
import fr.amory.libris.library.application.catalogue.FindCatalogueEditionResult.NoSuchEdition
import fr.amory.libris.library.application.tag.Tag
import fr.amory.libris.library.application.wish.ReaderWish
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfName
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.bookshelf.MembershipRole.VIEWER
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

class FindCatalogueEditionTest {
  private val lea = ReaderId.new()
  private val sam = ReaderId.new()
  private val bookshelves = BookshelvesInMemory()
  private val copies = CopiesInMemory()
  private val editions = EditionsInMemory().also {
    it.insert(ASTERIX_LE_GAULOIS)
    it.insert(ROMANCE_DAWN)
  }
  private val seriesRepository = SeriesInMemory().also { repository ->
    listOf(ASTERIX, ONE_PIECE).forEach { repository.findOrInsert(it) }
  }
  private val readings = ReadingsInMemory()
  private val readers = ReadersInMemory()
  private val readerTagsRepository = ReaderTagsInMemory()
  private val wishes = WishesInMemory()
  private val now = MutableClock().instant()
  private val findCatalogueEdition =
    FindCatalogueEdition(
      bookshelves,
      copies,
      editions,
      seriesRepository,
      ReadersViewOf(readings, readers, readerTagsRepository, wishes, bookshelves),
    )

  @Test
  fun `an edition of the reader's catalogue is found with its series and its copies`() {
    // Given
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER))
    copies.insert(copyOn(leasBookshelf, ROMANCE_DAWN.id))
    val copy = copyOn(leasBookshelf, ASTERIX_LE_GAULOIS.id).also { copies.insert(it) }

    // When
    val result = findCatalogueEdition(lea, ASTERIX_LE_GAULOIS.id)

    // Then
    result shouldBe Found(
      HeldEdition(
        ASTERIX_LE_GAULOIS,
        SeriesEntry("Astérix", 1),
        listOf(CopyOnBookshelf(copy.id, ReaderBookshelf(leasBookshelf.id, "Bibliothèque de Léa", OWNER))),
      ),
      ReadersView(null, emptyList(), emptyList(), null, emptyList()),
    )
  }

  @Test
  fun `an edition of the reader's catalogue is found with the reader's view of it`() {
    // Given
    val tom = readerNamed("tom", "Tom").also { readers.insert(it) }
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER))
    copies.insert(copyOn(leasBookshelf, ASTERIX_LE_GAULOIS.id))
    val leasReading = Reading(ReadingId.new(), lea, ASTERIX_LE_GAULOIS.id, READING, Rating(4), now, now)
    readings.insert(leasReading)
    readings.insert(Reading(ReadingId.new(), tom.id, ASTERIX_LE_GAULOIS.id, FINISHED, null, now, now))
    val names = TagNames.of(listOf(PIRATES_TAG)).shouldNotBeNull()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), tom.id, ASTERIX_LE_GAULOIS.id, names, now))

    // When
    val result = findCatalogueEdition(lea, ASTERIX_LE_GAULOIS.id)

    // Then
    result.shouldBeInstanceOf<Found>().readersView shouldBe ReadersView(
      leasReading,
      listOf(ReaderReading(tom.id, "Tom", FINISHED, null)),
      listOf(Tag(PIRATES_TAG, mine = false)),
      null,
      emptyList(),
    )
  }

  @Test
  fun `an edition the reader wishes and has no copy of is found with its series and their wish alone`() {
    // Given
    val wish = wishes.findOrInsert(Wish(WishId.new(), lea, ASTERIX_LE_GAULOIS.id, now))

    // When
    val result = findCatalogueEdition(lea, ASTERIX_LE_GAULOIS.id)

    // Then
    result shouldBe Found(
      HeldEdition(ASTERIX_LE_GAULOIS, SeriesEntry("Astérix", 1), emptyList()),
      ReadersView(null, emptyList(), emptyList(), wish, emptyList()),
    )
  }

  @Test
  fun `an edition a reader who shares wishes and the reader has no copy of is found with its series and that wish`() {
    // Given
    val tom = readerNamed("tom", "Tom").also { readers.insert(it) }
    bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER), Membership(tom.id, VIEWER))
    wishes.findOrInsert(Wish(WishId.new(), tom.id, ASTERIX_LE_GAULOIS.id, now))

    // When
    val result = findCatalogueEdition(lea, ASTERIX_LE_GAULOIS.id)

    // Then
    result shouldBe Found(
      HeldEdition(ASTERIX_LE_GAULOIS, SeriesEntry("Astérix", 1), emptyList()),
      ReadersView(null, emptyList(), emptyList(), null, listOf(ReaderWish(tom.id, "Tom", now))),
    )
  }

  @Test
  fun `a copy on a bookshelf the reader does not belong to is left out`() {
    // Given
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER))
    val samsBookshelf = bookshelfOf("Bibliothèque de Sam", Membership(sam, OWNER))
    val leasCopy = copyOn(leasBookshelf, ASTERIX_LE_GAULOIS.id).also { copies.insert(it) }
    copies.insert(copyOn(samsBookshelf, ASTERIX_LE_GAULOIS.id))

    // When
    val result = findCatalogueEdition(lea, ASTERIX_LE_GAULOIS.id)

    // Then
    result.shouldBeInstanceOf<Found>().held.copies shouldBe listOf(
      CopyOnBookshelf(leasCopy.id, ReaderBookshelf(leasBookshelf.id, "Bibliothèque de Léa", OWNER)),
    )
  }

  @Test
  fun `an edition on two of the reader's bookshelves answers both copies`() {
    // Given
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER))
    val salon = bookshelfOf("Salon", Membership(sam, OWNER), Membership(lea, VIEWER))
    val leasCopy = copyOn(leasBookshelf, ASTERIX_LE_GAULOIS.id).also { copies.insert(it) }
    val salonsCopy = copyOn(salon, ASTERIX_LE_GAULOIS.id).also { copies.insert(it) }

    // When
    val result = findCatalogueEdition(lea, ASTERIX_LE_GAULOIS.id)

    // Then
    result.shouldBeInstanceOf<Found>().held.copies shouldContainExactlyInAnyOrder listOf(
      CopyOnBookshelf(leasCopy.id, ReaderBookshelf(leasBookshelf.id, "Bibliothèque de Léa", OWNER)),
      CopyOnBookshelf(salonsCopy.id, ReaderBookshelf(salon.id, "Salon", VIEWER)),
    )
  }

  @Test
  fun `an edition only on bookshelves the reader does not belong to is no such edition`() {
    // Given
    val samsBookshelf = bookshelfOf("Bibliothèque de Sam", Membership(sam, OWNER))
    val leasBookshelf = bookshelfOf("Bibliothèque de Léa", Membership(lea, OWNER))
    copies.insert(copyOn(samsBookshelf, ASTERIX_LE_GAULOIS.id))
    copies.insert(copyOn(leasBookshelf, ROMANCE_DAWN.id))

    // When
    val result = findCatalogueEdition(lea, ASTERIX_LE_GAULOIS.id)

    // Then
    result shouldBe NoSuchEdition
  }

  private fun bookshelfOf(name: String, vararg memberships: Membership): Bookshelf =
    bookshelfOf(BookshelfId.new(), BookshelfName(name), memberships.toList()).also { bookshelves.insert(it) }
}

private val ASTERIX = Series(SeriesId.new(), "Astérix", BD)

private val ONE_PIECE = Series(SeriesId.new(), "One piece", MANGA)

private val ASTERIX_LE_GAULOIS = Edition(
  id = EditionId.new(),
  isbn = null,
  kind = BD,
  title = "Astérix le Gaulois",
  subtitle = null,
  contributions = Contributions.of(emptyList()),
  seriesVolume = SeriesVolume(ASTERIX.id, 1),
  collection = null,
  publisher = null,
  publicationYear = null,
  language = null,
  pageCount = null,
  summary = null,
  coverName = null,
)

private val ROMANCE_DAWN = ASTERIX_LE_GAULOIS.copy(
  id = EditionId.new(),
  kind = MANGA,
  title = "Romance dawn",
  seriesVolume = SeriesVolume(ONE_PIECE.id, 1),
)

private val PIRATES_TAG = TagName("pirates")
