package fr.amory.libris.library.infrastructure.persistence

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.infrastructure.persistence.JdbcEditionRepository
import fr.amory.libris.bibliography.infrastructure.persistence.JdbcSeriesRepository
import fr.amory.libris.fixture.JdbcSliceTest
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfName
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.bookshelf.MembershipRole.VIEWER
import fr.amory.libris.library.domain.copy.CatalogueFilter
import fr.amory.libris.library.domain.copy.EditionIdPage
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.fixture.bookshelfOf
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import java.time.Instant
import java.util.UUID

@JdbcSliceTest
@Suppress("LongParameterList")
class JdbcCatalogueEditionsTest @Autowired constructor(
  catalogueEditions: JdbcCatalogueEditions,
  copies: JdbcCopyRepository,
  editions: JdbcEditionRepository,
  seriesRepository: JdbcSeriesRepository,
  bookshelves: JdbcBookshelfRepository,
  readers: JdbcReaderRepository,
  readerTagsRepository: JdbcReaderTagsRepository) :
  JdbcCatalogueEditionsGivens(
    catalogueEditions,
    copies,
    editions,
    seriesRepository,
    bookshelves,
    readers,
    readerTagsRepository,
  ) {
  @Test
  fun `the page holds the reader's editions alone`() {
    // Given
    val leas = heldOn(leasBookshelf, edition("Les cigares du pharaon", "Tintin", 1))
    heldOn(tomsBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(leas.id), null)
  }

  @Test
  fun `editions are ordered by series name, or by title without a series`() {
    // Given
    heldOn(leasBookshelf, edition("Les cigares du pharaon", "Tintin", 1))
    heldOn(leasBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE)

    // Then
    titlesOf(page) shouldBe listOf("Pierre et le loup", "Les cigares du pharaon")
  }

  @Test
  fun `the order ignores case`() {
    // Given
    heldOn(leasBookshelf, edition("Un ninja", "Naruto", 1))
    heldOn(leasBookshelf, edition("maus"))

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE)

    // Then
    titlesOf(page) shouldBe listOf("maus", "Un ninja")
  }

  @Test
  fun `the order ignores accents`() {
    // Given
    heldOn(leasBookshelf, edition("Légendes en exil", "Fables", 1))
    heldOn(leasBookshelf, edition("Émile et les détectives"))

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE)

    // Then
    titlesOf(page) shouldBe listOf("Émile et les détectives", "Légendes en exil")
  }

  @Test
  fun `the tomes of a series are ordered as numbers`() {
    // Given
    heldOn(leasBookshelf, edition("Le vrai visage d'Arlong", "One piece", 10))
    heldOn(leasBookshelf, edition("Une vérité qui blesse", "One piece", 3))

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE)

    // Then
    titlesOf(page) shouldBe listOf("Une vérité qui blesse", "Le vrai visage d'Arlong")
  }

  @Test
  fun `an edition of the series without a tome comes after its numbered tomes`() {
    // Given
    heldOn(leasBookshelf, edition("Astérix et ses amis", "Astérix"))
    heldOn(leasBookshelf, edition("Astérix le Gaulois", "Astérix", 1))

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE)

    // Then
    titlesOf(page) shouldBe listOf("Astérix le Gaulois", "Astérix et ses amis")
  }

  @Test
  fun `editions of one series and tome are ordered by title`() {
    // Given
    heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1))
    heldOn(leasBookshelf, edition("À l'aube d'une grande aventure", "One piece", 1))

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE)

    // Then
    titlesOf(page) shouldBe listOf("À l'aube d'une grande aventure", "Romance dawn")
  }

  @Test
  fun `editions equal on series, tome and title are ordered by id`() {
    // Given
    val first = EditionId(UUID.fromString(LESSER_TWIN))
    val second = EditionId(UUID.fromString(GREATER_TWIN))
    heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1, second))
    heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1, first))

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE)

    // Then
    page.editionIds shouldBe listOf(first, second)
  }

  @Test
  fun `a full page names its last edition as next`() {
    // Given
    val romans = romansHeldOn(leasBookshelf, 1..3)

    // When
    val page = catalogueEditions.findPage(lea.id, null, 2)

    // Then
    titlesOf(page) shouldBe listOf("Roman 01", "Roman 02")
    page.next shouldBe romans.getValue(2).id
  }

  @Test
  fun `the page after an edition starts just after it`() {
    // Given
    val romans = romansHeldOn(leasBookshelf, 1..3)

    // When
    val page = catalogueEditions.findPage(lea.id, romans.getValue(2).id, 2)

    // Then
    titlesOf(page) shouldBe listOf("Roman 03")
    page.next shouldBe null
  }

  @Test
  fun `a page that ends the catalogue names no next`() {
    // Given
    romansHeldOn(leasBookshelf, 1..2)

    // When
    val page = catalogueEditions.findPage(lea.id, null, 2)

    // Then
    titlesOf(page) shouldBe listOf("Roman 01", "Roman 02")
    page.next shouldBe null
  }

  @Test
  fun `the pages after the tomes of a series reach its edition without a tome, then go on`() {
    // Given
    heldOn(leasBookshelf, edition("Babar"))
    val withoutTome = heldOn(leasBookshelf, edition("Astérix et ses amis", "Astérix"))
    val tomeTwo = heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))
    val tomeOne = heldOn(leasBookshelf, edition("Astérix le Gaulois", "Astérix", 1))

    // When
    val afterTomeOne = catalogueEditions.findPage(lea.id, tomeOne.id, 1)
    val afterTomeTwo = catalogueEditions.findPage(lea.id, tomeTwo.id, 1)
    val afterWithoutTome = catalogueEditions.findPage(lea.id, withoutTome.id, 1)

    // Then
    titlesOf(afterTomeOne) shouldBe listOf("La serpe d'or")
    titlesOf(afterTomeTwo) shouldBe listOf("Astérix et ses amis")
    titlesOf(afterWithoutTome) shouldBe listOf("Babar")
  }

  @Test
  fun `an after the reader no longer holds continues after its place`() {
    // Given
    heldOn(leasBookshelf, roman(1))
    val roman02 = heldOn(tomsBookshelf, roman(2))
    heldOn(leasBookshelf, roman(3))
    heldOn(leasBookshelf, roman(4))

    // When
    val page = catalogueEditions.findPage(lea.id, roman02.id, 2)

    // Then
    titlesOf(page) shouldBe listOf("Roman 03", "Roman 04")
    page.next shouldBe null
  }

  @Test
  fun `an after naming no edition answers an empty page`() {
    // Given
    heldOn(leasBookshelf, roman(1))

    // When
    val page = catalogueEditions.findPage(lea.id, EditionId.new(), 2)

    // Then
    page shouldBe EditionIdPage(emptyList(), null)
  }

  @Test
  fun `editions equal but for their id are split across a page without a repeat or a gap`() {
    // Given
    val roman01 = heldOn(leasBookshelf, roman(1))
    val greaterTwin = heldOn(leasBookshelf, roman(2, EditionId(UUID.fromString(GREATER_TWIN))))
    val lesserTwin = heldOn(leasBookshelf, roman(2, EditionId(UUID.fromString(LESSER_TWIN))))

    // When
    val first = catalogueEditions.findPage(lea.id, null, 2)
    val second = catalogueEditions.findPage(lea.id, first.next, 2)

    // Then
    first shouldBe EditionIdPage(listOf(roman01.id, lesserTwin.id), lesserTwin.id)
    second shouldBe EditionIdPage(listOf(greaterTwin.id), null)
  }

  @Test
  fun `an edition added between two pages does not shift the next`() {
    // Given
    romansHeldOn(leasBookshelf, 1..3)
    val first = catalogueEditions.findPage(lea.id, null, 2)
    heldOn(leasBookshelf, roman(0))

    // When
    val second = catalogueEditions.findPage(lea.id, first.next, 2)

    // Then
    titlesOf(second) shouldBe listOf("Roman 03")
    second.next shouldBe null
  }

  @Test
  fun `an edition on two of the reader's bookshelves comes once`() {
    // Given
    val salon = leasSalon()
    val edition = heldOn(leasBookshelf, heldOn(salon, roman(1)))

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(edition.id), null)
  }

  @Test
  fun `a tag finds the reader's editions carrying it`() {
    // Given
    val romanceDawn = heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1))
    heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))
    taggedBy(lea, romanceDawn, "manga")

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE, CatalogueFilter(tag = TagName("manga")))

    // Then
    page shouldBe EditionIdPage(listOf(romanceDawn.id), null)
  }

  @Test
  fun `a tag put by another reader finds the reader's edition carrying it`() {
    // Given
    val romanceDawn = heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1))
    taggedBy(tom, romanceDawn, "manga")

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE, CatalogueFilter(tag = TagName("manga")))

    // Then
    page shouldBe EditionIdPage(listOf(romanceDawn.id), null)
  }

  @Test
  fun `a tag finds no edition on another reader's bookshelf alone`() {
    // Given
    val romanceDawn = heldOn(tomsBookshelf, edition("Romance dawn", "One piece", 1))
    taggedBy(tom, romanceDawn, "manga")

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE, CatalogueFilter(tag = TagName("manga")))

    // Then
    page shouldBe EditionIdPage(emptyList(), null)
  }

  @Test
  fun `a tag is matched ignoring case and accents`() {
    // Given
    val romanceDawn = heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1))
    taggedBy(lea, romanceDawn, "shōnen")

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE, CatalogueFilter(tag = TagName("Shonen")))

    // Then
    page shouldBe EditionIdPage(listOf(romanceDawn.id), null)
  }

  @Test
  fun `an edition carrying a tag put by two readers comes once`() {
    // Given
    val romanceDawn = heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1))
    taggedBy(lea, romanceDawn, "manga")
    taggedBy(tom, romanceDawn, "manga")

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE, CatalogueFilter(tag = TagName("manga")))

    // Then
    page shouldBe EditionIdPage(listOf(romanceDawn.id), null)
  }

  @Test
  fun `the page of a tag after an edition starts just after it`() {
    // Given
    val romans = romansHeldOn(leasBookshelf, 1..3)
    romans.values.forEach { taggedBy(lea, it, "roman") }
    val after = romans.getValue(1).id

    // When
    val page = catalogueEditions.findPage(lea.id, after, PAGE_SIZE, CatalogueFilter(tag = TagName("roman")))

    // Then
    page shouldBe EditionIdPage(listOf(romans.getValue(2).id, romans.getValue(3).id), null)
  }

  @Test
  fun `a bookshelf finds the reader's editions with a copy on it`() {
    // Given
    val salon = leasSalon()
    heldOn(leasBookshelf, roman(1))
    val inTheSalon = heldOn(salon, roman(2))

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE, CatalogueFilter(bookshelfId = salon.id))

    // Then
    page shouldBe EditionIdPage(listOf(inTheSalon.id), null)
  }

  @Test
  fun `a bookshelf the reader does not belong to finds no edition, not even one they hold elsewhere`() {
    // Given
    heldOn(leasBookshelf, heldOn(tomsBookshelf, roman(1)))

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE, CatalogueFilter(bookshelfId = tomsBookshelf.id))

    // Then
    page shouldBe EditionIdPage(emptyList(), null)
  }

  @Test
  fun `a bookshelf the reader is a viewer of finds its editions`() {
    // Given
    val salon = bookshelfOf(
      BookshelfId.new(),
      BookshelfName("Salon"),
      listOf(Membership(tom.id, OWNER), Membership(lea.id, VIEWER)),
    )
    bookshelves.insert(salon)
    val edition = heldOn(salon, roman(1))

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE, CatalogueFilter(bookshelfId = salon.id))

    // Then
    page shouldBe EditionIdPage(listOf(edition.id), null)
  }

  @Test
  fun `an edition with two copies on the bookshelf comes once`() {
    // Given
    val edition = heldOn(leasBookshelf, heldOn(leasBookshelf, roman(1)))

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE, CatalogueFilter(bookshelfId = leasBookshelf.id))

    // Then
    page shouldBe EditionIdPage(listOf(edition.id), null)
  }

  @Test
  fun `a tag and a bookshelf together find the editions carrying the tag with a copy on the bookshelf`() {
    // Given
    val salon = leasSalon()
    val taggedInTheSalon = heldOn(salon, roman(1))
    heldOn(salon, roman(2))
    val taggedElsewhere = heldOn(leasBookshelf, roman(3))
    listOf(taggedInTheSalon, taggedElsewhere).forEach { taggedBy(lea, it, "roman") }

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE, CatalogueFilter(TagName("roman"), salon.id))

    // Then
    page shouldBe EditionIdPage(listOf(taggedInTheSalon.id), null)
  }

  @Test
  fun `the first of each series is its first tome`() {
    // Given
    heldOn(leasBookshelf, edition("Aux prises avec Baggy", "One piece", 2))
    val romanceDawn = heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1))
    heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))
    val asterixLeGaulois = heldOn(leasBookshelf, edition("Astérix le Gaulois", "Astérix", 1))

    // When
    val firsts = catalogueEditions.findFirstOfEachSeries(lea.id)

    // Then
    firsts shouldBe setOf(romanceDawn.id, asterixLeGaulois.id)
  }

  @Test
  fun `the first of a series is the first the reader holds`() {
    // Given
    heldOn(tomsBookshelf, edition("Astérix le Gaulois", "Astérix", 1))
    val laSerpeDOr = heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))

    // When
    val firsts = catalogueEditions.findFirstOfEachSeries(lea.id)

    // Then
    firsts shouldBe setOf(laSerpeDOr.id)
  }

  @Test
  fun `the first of a series has a tome when one of its editions has one`() {
    // Given
    heldOn(leasBookshelf, edition("Astérix et ses amis", "Astérix"))
    val asterixLeGaulois = heldOn(leasBookshelf, edition("Astérix le Gaulois", "Astérix", 1))

    // When
    val firsts = catalogueEditions.findFirstOfEachSeries(lea.id)

    // Then
    firsts shouldBe setOf(asterixLeGaulois.id)
  }

  @Test
  fun `without a tome, the first of a series is the first by title`() {
    // Given
    val lesser = EditionId(UUID.fromString(LESSER_TWIN))
    val greater = EditionId(UUID.fromString(GREATER_TWIN))
    heldOn(leasBookshelf, edition("Le Petit Nicolas", "Le Petit Nicolas", id = lesser))
    val alaRecre = heldOn(leasBookshelf, edition("À la récré du Petit Nicolas", "Le Petit Nicolas", id = greater))

    // When
    val firsts = catalogueEditions.findFirstOfEachSeries(lea.id)

    // Then
    firsts shouldBe setOf(alaRecre.id)
  }

  @Test
  fun `a title that differs at a space comes before the longer word`() {
    // Given
    heldOn(leasBookshelf, edition("Les cigares du pharaon", "Les classiques"))
    val leSecret = heldOn(leasBookshelf, edition("Le secret de l'Espadon", "Les classiques"))

    // When
    val firsts = catalogueEditions.findFirstOfEachSeries(lea.id)

    // Then
    firsts shouldBe setOf(leSecret.id)
  }

  @Test
  fun `editions alike but for their id, the first of a series is the lesser id`() {
    // Given
    val lesser = EditionId(UUID.fromString(LESSER_TWIN))
    val greater = EditionId(UUID.fromString(GREATER_TWIN))
    heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1, greater))
    heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1, lesser))

    // When
    val firsts = catalogueEditions.findFirstOfEachSeries(lea.id)

    // Then
    firsts shouldBe setOf(lesser)
  }

  @Test
  fun `on a bookshelf, the first of a series is the first of its editions there`() {
    // Given
    val salon = leasSalon()
    heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1))
    heldOn(salon, edition("Piège", "One piece", 3))
    val baggy = heldOn(salon, edition("Aux prises avec Baggy", "One piece", 2))

    // When
    val firsts = catalogueEditions.findFirstOfEachSeries(lea.id, salon.id)

    // Then
    firsts shouldBe setOf(baggy.id)
  }

  @Test
  fun `a bookshelf the reader does not belong to has no first of a series, not even one they hold elsewhere`() {
    // Given
    val romanceDawn = heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1))
    heldOn(tomsBookshelf, romanceDawn)

    // When
    val firsts = catalogueEditions.findFirstOfEachSeries(lea.id, tomsBookshelf.id)

    // Then
    firsts shouldBe emptySet()
  }

  @Test
  fun `the latest are the reader's editions, the one whose copy was added last first`() {
    // Given
    val first = heldOn(leasBookshelf, roman(1), ADDED_AT)
    val second = heldOn(leasBookshelf, roman(2), ADDED_AT.plusSeconds(60))

    // When
    val latest = catalogueEditions.findLatest(lea.id, PAGE_SIZE)

    // Then
    latest shouldBe listOf(second.id, first.id)
  }

  @Test
  fun `an edition among the latest comes once, at its latest copy`() {
    // Given
    val salon = leasSalon()
    val x = heldOn(leasBookshelf, roman(1), ADDED_AT)
    val y = heldOn(leasBookshelf, roman(2), ADDED_AT.plusSeconds(60))
    heldOn(salon, x, ADDED_AT.plusSeconds(120))

    // When
    val latest = catalogueEditions.findLatest(lea.id, PAGE_SIZE)

    // Then
    latest shouldBe listOf(x.id, y.id)
  }

  @Test
  fun `a copy on a bookshelf the reader does not belong to counts for nothing among the latest`() {
    // Given
    val x = heldOn(leasBookshelf, roman(1), ADDED_AT)
    val y = heldOn(leasBookshelf, roman(2), ADDED_AT.plusSeconds(60))
    heldOn(tomsBookshelf, x, ADDED_AT.plusSeconds(120))

    // When
    val latest = catalogueEditions.findLatest(lea.id, PAGE_SIZE)

    // Then
    latest shouldBe listOf(y.id, x.id)
  }

  @Test
  fun `the latest are at most the size asked`() {
    // Given
    heldOn(leasBookshelf, roman(1), ADDED_AT)
    val second = heldOn(leasBookshelf, roman(2), ADDED_AT.plusSeconds(60))
    val third = heldOn(leasBookshelf, roman(3), ADDED_AT.plusSeconds(120))

    // When
    val latest = catalogueEditions.findLatest(lea.id, 2)

    // Then
    latest shouldBe listOf(third.id, second.id)
  }

  @Test
  fun `the latest added at one instant come in the order of the catalogue`() {
    // Given
    val emileId = EditionId(UUID.fromString(LEAST_OF_THREE))
    val asterixId = EditionId(UUID.fromString(MIDDLE_OF_THREE))
    val romanceDawnId = EditionId(UUID.fromString(GREATEST_OF_THREE))
    heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1, romanceDawnId), ADDED_AT)
    heldOn(leasBookshelf, edition("Émile et les détectives", id = emileId), ADDED_AT)
    heldOn(leasBookshelf, edition("Astérix le Gaulois", "Astérix", 1, asterixId), ADDED_AT)

    // When
    val latest = catalogueEditions.findLatest(lea.id, PAGE_SIZE)

    // Then
    latest shouldBe listOf(asterixId, emileId, romanceDawnId)
  }

  private fun titlesOf(page: EditionIdPage): List<String> {
    val titles = editions.findByIds(page.editionIds).associate { it.id to it.title }
    return page.editionIds.map { titles.getValue(it) }
  }
}

private const val LESSER_TWIN = "00000000-0000-7000-8000-000000000001"
private const val GREATER_TWIN = "00000000-0000-7000-8000-000000000002"

private val ADDED_AT = Instant.parse("2026-12-13T09:30:00Z")

private const val LEAST_OF_THREE = "00000000-0000-7000-8000-000000000003"
private const val MIDDLE_OF_THREE = "00000000-0000-7000-8000-000000000004"
private const val GREATEST_OF_THREE = "00000000-0000-7000-8000-000000000005"
