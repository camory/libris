package fr.amory.libris.library.infrastructure.persistence

import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.ContributionRole.ARTIST
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Isbn
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesVolume
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.bibliography.infrastructure.persistence.JdbcEditionRepository
import fr.amory.libris.bibliography.infrastructure.persistence.JdbcSeriesRepository
import fr.amory.libris.fixture.JdbcSliceTest
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfName
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.copy.CatalogueQuery
import fr.amory.libris.library.domain.copy.EditionIdPage
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.library.domain.tag.ReaderTags
import fr.amory.libris.library.domain.tag.ReaderTagsId
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.tag.TagNames
import fr.amory.libris.library.fixture.bookshelfOf
import fr.amory.libris.library.fixture.bookshelfOwnedBy
import fr.amory.libris.library.fixture.copyOn
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import java.time.Instant
import java.util.UUID

@JdbcSliceTest
@Suppress("LargeClass", "LongParameterList")
class JdbcCatalogueEditionsTest @Autowired constructor(
  private val catalogueEditions: JdbcCatalogueEditions,
  private val copies: JdbcCopyRepository,
  private val editions: JdbcEditionRepository,
  private val seriesRepository: JdbcSeriesRepository,
  private val bookshelves: JdbcBookshelfRepository,
  private val readers: JdbcReaderRepository,
  private val readerTagsRepository: JdbcReaderTagsRepository) {
  private val lea = readerNamed("lea", "Léa")
  private val tom = readerNamed("tom", "Tom")
  private val leasBookshelf = bookshelfOwnedBy(lea)
  private val tomsBookshelf = bookshelfOwnedBy(tom)

  @BeforeEach
  fun insertLeaAndTom() {
    listOf(lea, tom).forEach(readers::insert)
    listOf(leasBookshelf, tomsBookshelf).forEach(bookshelves::insert)
  }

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
    val salon = bookshelfOf(BookshelfId.new(), BookshelfName("Salon"), listOf(Membership(lea.id, OWNER)))
    bookshelves.insert(salon)
    val edition = heldOn(leasBookshelf, heldOn(salon, roman(1)))

    // When
    val page = catalogueEditions.findPage(lea.id, null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(edition.id), null)
  }

  @Test
  fun `a whole ISBN finds the reader's edition of that ISBN alone`() {
    // Given
    val laSerpeDOr = heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2, isbn = isbnOf(LA_SERPE_D_OR)))
    heldOn(leasBookshelf, edition("Astérix et les Goths", "Astérix", 3, isbn = isbnOf(ASTERIX_ET_LES_GOTHS)))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery(LA_SERPE_D_OR), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(laSerpeDOr.id), null)
  }

  @Test
  fun `an ISBN finds no edition on another reader's bookshelf alone`() {
    // Given
    heldOn(tomsBookshelf, edition("La serpe d'or", "Astérix", 2, isbn = isbnOf(LA_SERPE_D_OR)))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery(LA_SERPE_D_OR), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(emptyList(), null)
  }

  @Test
  fun `twelve digits of an ISBN find no edition`() {
    // Given
    heldOn(leasBookshelf, edition("Pierre et le loup"))
    heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2, isbn = isbnOf(LA_SERPE_D_OR)))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery(LA_SERPE_D_OR.dropLast(1)), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(emptyList(), null)
  }

  @Test
  fun `a word of the title finds the reader's edition holding it`() {
    // Given
    val laSerpeDOr = heldOn(leasBookshelf, edition("La serpe d'or"))
    heldOn(leasBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("serpe"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(laSerpeDOr.id), null)
  }

  @Test
  fun `a word of the subtitle finds its edition`() {
    // Given
    val maus = heldOn(leasBookshelf, stored(editionTitled("Maus").copy(subtitle = "Un survivant raconte")))
    heldOn(leasBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("survivant"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(maus.id), null)
  }

  @Test
  fun `a word of the series' name finds its edition`() {
    // Given
    val lesCigares = heldOn(leasBookshelf, edition("Les cigares du pharaon", "Tintin", 4))
    heldOn(leasBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("tintin"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(lesCigares.id), null)
  }

  @Test
  fun `a word of an author's name finds its edition`() {
    // Given
    val byUderzo = Contributions.of(listOf(Contribution("Albert Uderzo", ARTIST)))
    val laSerpeDOr = heldOn(leasBookshelf, stored(editionTitled("La serpe d'or").copy(contributions = byUderzo)))
    heldOn(leasBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("uderzo"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(laSerpeDOr.id), null)
  }

  @Test
  fun `a word is found ignoring accents`() {
    // Given
    val emile = heldOn(leasBookshelf, edition("Émile et les détectives"))
    heldOn(leasBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("emile"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(emile.id), null)
  }

  @Test
  fun `a word of letters and digits is found ignoring accents`() {
    // Given
    val pokemon2 = heldOn(leasBookshelf, edition("Pokémon2"))
    heldOn(leasBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("pokemon"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(pokemon2.id), null)
  }

  @Test
  fun `a hyphenated word of letters and digits is found ignoring accents`() {
    // Given
    val rougePokemon2 = heldOn(leasBookshelf, edition("Rouge-Pokémon2"))
    heldOn(leasBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("rouge-pokemon2"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(rougePokemon2.id), null)
  }

  @Test
  fun `a word of letters, digits and a dot is found ignoring accents`() {
    // Given
    val cafe = heldOn(leasBookshelf, edition("Café2.1"))
    heldOn(leasBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("cafe"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(cafe.id), null)
  }

  @Test
  fun `a word is found when it begins a word`() {
    // Given
    val pierreEtLeLoup = heldOn(leasBookshelf, edition("Pierre et le loup"))
    heldOn(leasBookshelf, edition("La serpe d'or"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("pier"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(pierreEtLeLoup.id), null)
  }

  @Test
  fun `every word is required`() {
    // Given
    heldOn(leasBookshelf, edition("La serpe d'or"))
    heldOn(leasBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("serpe loup"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(emptyList(), null)
  }

  @Test
  fun `words are found in any order`() {
    // Given
    val pierreEtLeLoup = heldOn(leasBookshelf, edition("Pierre et le loup"))
    heldOn(leasBookshelf, edition("La serpe d'or"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("loup pierre"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(pierreEtLeLoup.id), null)
  }

  @Test
  fun `signs of the search syntax among the words are no words`() {
    // Given
    val laSerpeDOr = heldOn(leasBookshelf, edition("La serpe d'or"))
    heldOn(leasBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("serpe & !"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(laSerpeDOr.id), null)
  }

  @Test
  fun `the page of a search after an edition starts just after it`() {
    // Given
    val romans = romansHeldOn(leasBookshelf, 1..3)

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("roman"), romans.getValue(1).id, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(romans.getValue(2).id, romans.getValue(3).id), null)
  }

  @Test
  fun `words find no edition on another reader's bookshelf alone`() {
    // Given
    heldOn(tomsBookshelf, edition("La serpe d'or"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("serpe"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(emptyList(), null)
  }

  @Test
  fun `a word of digits finds the edition whose tome is that number`() {
    // Given
    val tomeTwo = heldOn(leasBookshelf, edition("Aux prises avec Baggy et ses hommes", "One piece", 2))
    heldOn(leasBookshelf, edition("Le début de la légende", "One piece", 12))
    heldOn(leasBookshelf, edition("Duel à Alubarna", "One piece", 20))
    heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("one piece 2"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(tomeTwo.id), null)
  }

  @Test
  fun `a word of digits is still found where it begins a word`() {
    // Given
    val nineteenEightyFour = heldOn(leasBookshelf, edition("1984"))
    heldOn(leasBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("1984"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(nineteenEightyFour.id), null)
  }

  @Test
  fun `a word of digits is the tome of the number it writes`() {
    // Given
    val tomeTwo = heldOn(leasBookshelf, edition("Aux prises avec Baggy et ses hommes", "One piece", 2))
    heldOn(leasBookshelf, edition("Duel à Alubarna", "One piece", 20))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("one piece 02"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(tomeTwo.id), null)
  }

  @Test
  fun `a word of digits past any tome finds no edition`() {
    // Given
    heldOn(leasBookshelf, edition("Aux prises avec Baggy et ses hommes", "One piece", 2))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("one piece 123456789012345678901234"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(emptyList(), null)
  }

  @Test
  fun `tome is a word like any other`() {
    // Given
    heldOn(leasBookshelf, edition("Aux prises avec Baggy et ses hommes", "One piece", 2))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("one piece tome 2"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(emptyList(), null)
  }

  @Test
  fun `a query of no word finds no edition`() {
    // Given
    heldOn(leasBookshelf, edition("La serpe d'or"))
    heldOn(leasBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("& !"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(emptyList(), null)
  }

  @Test
  fun `an edition saved with another title is found by its new title`() {
    // Given
    val romanceDawn = heldOn(leasBookshelf, edition("Romance dawn"))
    heldOn(leasBookshelf, edition("Pierre et le loup"))
    editions.update(romanceDawn.copy(title = "À l'aube d'une grande aventure"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("aventure"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(romanceDawn.id), null)
  }

  @Test
  fun `an edition saved with another title is no longer found by its old title`() {
    // Given
    val romanceDawn = heldOn(leasBookshelf, edition("Romance dawn"))
    heldOn(leasBookshelf, edition("Pierre et le loup"))
    editions.update(romanceDawn.copy(title = "À l'aube d'une grande aventure"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("romance"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(emptyList(), null)
  }

  @Test
  fun `an edition saved with another subtitle is found by its new subtitle`() {
    // Given
    val maus = heldOn(leasBookshelf, edition("Maus"))
    heldOn(leasBookshelf, edition("Pierre et le loup"))
    editions.update(maus.copy(subtitle = "Un survivant raconte"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("survivant"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(maus.id), null)
  }

  @Test
  fun `an edition saved into a series is found by the series' name`() {
    // Given
    val lesCigares = heldOn(leasBookshelf, edition("Les cigares du pharaon"))
    heldOn(leasBookshelf, edition("Pierre et le loup"))
    val tintin = seriesRepository.findOrInsert(Series(SeriesId.new(), "Tintin"))
    editions.update(lesCigares.copy(seriesVolume = SeriesVolume(tintin.id, 4)))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("tintin"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(lesCigares.id), null)
  }

  @Test
  fun `an edition saved with another author is found by the author's name`() {
    // Given
    val laSerpeDOr = heldOn(leasBookshelf, edition("La serpe d'or"))
    heldOn(leasBookshelf, edition("Pierre et le loup"))
    editions.update(laSerpeDOr.copy(contributions = Contributions.of(listOf(Contribution("Albert Uderzo", ARTIST)))))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("uderzo"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(laSerpeDOr.id), null)
  }

  @Test
  fun `an author respelled by a save leaves the author's other editions found by the name respelled`() {
    // Given
    val byUderzo = Contributions.of(listOf(Contribution("Albert Uderzo", ARTIST)))
    val laSerpeDOr = heldOn(leasBookshelf, stored(editionTitled("La serpe d'or").copy(contributions = byUderzo)))
    val lesGoths = heldOn(leasBookshelf, stored(editionTitled("Astérix et les Goths").copy(contributions = byUderzo)))
    editions.update(laSerpeDOr.copy(contributions = Contributions.of(listOf(Contribution("Albert Udérzo", ARTIST)))))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("udérzo"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(lesGoths.id, laSerpeDOr.id), null)
  }

  @Test
  fun `a word misspelled finds the reader's nearest editions, said near`() {
    // Given
    val lesGoths = heldOn(leasBookshelf, edition("Astérix et les Goths", "Astérix", 3))
    val laSerpeDOr = heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))
    heldOn(leasBookshelf, edition("Pierre et le loup"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("asterik"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(laSerpeDOr.id, lesGoths.id), null, near = true)
  }

  @Test
  fun `a word misspelled with an accent finds its nearest`() {
    // Given
    val lesGoths = heldOn(leasBookshelf, edition("Astérix et les Goths", "Astérix", 3))
    val laSerpeDOr = heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("astérik"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(laSerpeDOr.id, lesGoths.id), null, near = true)
  }

  @Test
  fun `words found leave no room for near editions`() {
    // Given
    val lesGoths = heldOn(leasBookshelf, edition("Astérix et les Goths", "Astérix", 3))
    heldOn(leasBookshelf, edition("Goth"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("goths"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(lesGoths.id), null, near = false)
  }

  @Test
  fun `words found before after leave no near page after it`() {
    // Given
    val lesGoths = heldOn(leasBookshelf, edition("Astérix et les Goths", "Astérix", 3))
    heldOn(leasBookshelf, edition("Goth"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("goths"), lesGoths.id, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(emptyList(), null, near = false)
  }

  @Test
  fun `words found on another reader's bookshelf alone leave the reader's near editions`() {
    // Given
    heldOn(tomsBookshelf, edition("Astérix et les Goths", "Astérix", 3))
    val goth = heldOn(leasBookshelf, edition("Goth"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("goths"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(goth.id), null, near = true)
  }

  @Test
  fun `near editions come in the catalogue's pages`() {
    // Given
    val lesGoths = heldOn(leasBookshelf, edition("Astérix et les Goths", "Astérix", 3))
    val laSerpeDOr = heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("asterik"), laSerpeDOr.id, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(lesGoths.id), null, near = true)
  }

  @Test
  fun `no near edition either answers an empty page, not near`() {
    // Given
    heldOn(leasBookshelf, edition("Astérix et les Goths", "Astérix", 3))
    heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("gaston"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(emptyList(), null, near = false)
  }

  @Test
  fun `a word beginning a tag's name finds the reader's edition carrying it`() {
    // Given
    val laSerpeDOr = heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))
    heldOn(leasBookshelf, edition("Astérix et les Goths", "Astérix", 3))
    taggedBy(lea, laSerpeDOr, "policier")

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("poli"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(laSerpeDOr.id), null)
  }

  @Test
  fun `a tag's name misspelled finds the reader's edition carrying it, said near`() {
    // Given
    val laSerpeDOr = heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))
    heldOn(leasBookshelf, edition("Astérix et les Goths", "Astérix", 3))
    taggedBy(lea, laSerpeDOr, "policier")

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("policer"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(laSerpeDOr.id), null, near = true)
  }

  @Test
  fun `a tag finds the reader's editions carrying it`() {
    // Given
    val romanceDawn = heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1))
    heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))
    taggedBy(lea, romanceDawn, "manga")

    // When
    val page = catalogueEditions.findPage(lea.id, TagName("manga"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(romanceDawn.id), null)
  }

  @Test
  fun `a tag put by another reader finds the reader's edition carrying it`() {
    // Given
    val romanceDawn = heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1))
    taggedBy(tom, romanceDawn, "manga")

    // When
    val page = catalogueEditions.findPage(lea.id, TagName("manga"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(romanceDawn.id), null)
  }

  @Test
  fun `a tag finds no edition on another reader's bookshelf alone`() {
    // Given
    val romanceDawn = heldOn(tomsBookshelf, edition("Romance dawn", "One piece", 1))
    taggedBy(tom, romanceDawn, "manga")

    // When
    val page = catalogueEditions.findPage(lea.id, TagName("manga"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(emptyList(), null)
  }

  @Test
  fun `a tag is matched ignoring case and accents`() {
    // Given
    val romanceDawn = heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1))
    taggedBy(lea, romanceDawn, "shōnen")

    // When
    val page = catalogueEditions.findPage(lea.id, TagName("Shonen"), null, PAGE_SIZE)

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
    val page = catalogueEditions.findPage(lea.id, TagName("manga"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(romanceDawn.id), null)
  }

  @Test
  fun `the page of a tag after an edition starts just after it`() {
    // Given
    val romans = romansHeldOn(leasBookshelf, 1..3)
    romans.values.forEach { taggedBy(lea, it, "roman") }

    // When
    val page = catalogueEditions.findPage(lea.id, TagName("roman"), romans.getValue(1).id, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(romans.getValue(2).id, romans.getValue(3).id), null)
  }

  @Test
  fun `words among a tag find the reader's editions carrying it that the words find`() {
    // Given
    heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1))
    val auxPrises = heldOn(leasBookshelf, edition("Aux prises avec Baggy", "One piece", 2))
    val laSerpeDOr = heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))
    taggedBy(lea, auxPrises, "à prêter")
    taggedBy(lea, laSerpeDOr, "à prêter")

    // When
    val page = catalogueEditions.findPage(lea.id, TagName("à prêter"), CatalogueQuery("one piece"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(auxPrises.id), null)
  }

  @Test
  fun `an ISBN among a tag finds the edition of that ISBN carrying it`() {
    // Given
    val laSerpeDOr = heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2, isbn = isbnOf(LA_SERPE_D_OR)))
    taggedBy(lea, laSerpeDOr, "à prêter")

    // When
    val page = catalogueEditions.findPage(lea.id, TagName("à prêter"), CatalogueQuery(LA_SERPE_D_OR), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(laSerpeDOr.id), null)
  }

  @Test
  fun `an ISBN among a tag finds no edition not carrying it`() {
    // Given
    heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2, isbn = isbnOf(LA_SERPE_D_OR)))
    val lesGoths = heldOn(leasBookshelf, edition("Astérix et les Goths", "Astérix", 3))
    taggedBy(lea, lesGoths, "à prêter")

    // When
    val page = catalogueEditions.findPage(lea.id, TagName("à prêter"), CatalogueQuery(LA_SERPE_D_OR), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(emptyList(), null)
  }

  @Test
  fun `a word misspelled among a tag finds the nearest editions carrying it, said near`() {
    // Given
    val lesGoths = heldOn(leasBookshelf, edition("Astérix et les Goths", "Astérix", 3))
    heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))
    taggedBy(lea, lesGoths, "à lire")

    // When
    val page = catalogueEditions.findPage(lea.id, TagName("à lire"), CatalogueQuery("asterik"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(lesGoths.id), null, near = true)
  }

  @Test
  fun `words found on an edition without the tag leave the near editions carrying it`() {
    // Given
    heldOn(leasBookshelf, edition("Astérix et les Goths", "Astérix", 3))
    val goth = heldOn(leasBookshelf, edition("Goth"))
    taggedBy(lea, goth, "à lire")

    // When
    val page = catalogueEditions.findPage(lea.id, TagName("à lire"), CatalogueQuery("goths"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(goth.id), null, near = true)
  }

  @Test
  fun `words found among a tag leave no room for near editions`() {
    // Given
    val lesGoths = heldOn(leasBookshelf, edition("Astérix et les Goths", "Astérix", 3))
    val goth = heldOn(leasBookshelf, edition("Goth"))
    taggedBy(lea, lesGoths, "à lire")
    taggedBy(lea, goth, "à lire")

    // When
    val page = catalogueEditions.findPage(lea.id, TagName("à lire"), CatalogueQuery("goths"), null, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(lesGoths.id), null, near = false)
  }

  @Test
  fun `the page of a search among a tag after an edition starts just after it`() {
    // Given
    val romans = romansHeldOn(leasBookshelf, 1..3)
    romans.values.forEach { taggedBy(lea, it, "roman") }
    val after = romans.getValue(1).id

    // When
    val page = catalogueEditions.findPage(lea.id, TagName("roman"), CatalogueQuery("roman"), after, PAGE_SIZE)

    // Then
    page shouldBe EditionIdPage(listOf(romans.getValue(2).id, romans.getValue(3).id), null)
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

  private fun titlesOf(page: EditionIdPage): List<String> {
    val titles = editions.findByIds(page.editionIds).associate { it.id to it.title }
    return page.editionIds.map { titles.getValue(it) }
  }

  private fun edition(
    title: String,
    seriesName: String? = null,
    volumeNumber: Int? = null,
    id: EditionId = EditionId.new(),
    isbn: Isbn? = null): Edition =
    stored(
      editionTitled(title).copy(
        id = id,
        isbn = isbn,
        seriesVolume = seriesName?.let {
          SeriesVolume(seriesRepository.findOrInsert(Series(SeriesId.new(), it)).id, volumeNumber)
        },
      ),
    )

  private fun stored(edition: Edition): Edition =
    edition.also(editions::insert)

  private fun romansHeldOn(bookshelf: Bookshelf, numbers: IntRange): Map<Int, Edition> =
    numbers.reversed().associateWith { heldOn(bookshelf, roman(it)) }

  private fun roman(number: Int, id: EditionId = EditionId.new()): Edition =
    edition("Roman %02d".format(number), id = id)

  private fun heldOn(bookshelf: Bookshelf, edition: Edition): Edition {
    copies.insert(copyOn(bookshelf, edition.id))
    return edition
  }

  private fun taggedBy(reader: Reader, edition: Edition, name: String) {
    val names = TagNames.of(listOf(TagName(name))).shouldNotBeNull()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), reader.id, edition.id, names, CREATED_AT))
  }
}

private fun editionTitled(title: String): Edition =
  Edition(
    id = EditionId.new(),
    isbn = null,
    kind = BD,
    title = title,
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

private const val PAGE_SIZE = 50
private const val LESSER_TWIN = "00000000-0000-7000-8000-000000000001"
private const val GREATER_TWIN = "00000000-0000-7000-8000-000000000002"
private const val LA_SERPE_D_OR = "9782012101340"
private const val ASTERIX_ET_LES_GOTHS = "9782012101357"
private val CREATED_AT = Instant.parse("2026-12-10T09:30:00Z")
