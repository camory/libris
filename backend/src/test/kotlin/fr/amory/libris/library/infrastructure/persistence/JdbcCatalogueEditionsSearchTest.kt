package fr.amory.libris.library.infrastructure.persistence

import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.ContributionRole.ARTIST
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesVolume
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.bibliography.infrastructure.persistence.JdbcEditionRepository
import fr.amory.libris.bibliography.infrastructure.persistence.JdbcSeriesRepository
import fr.amory.libris.fixture.JdbcSliceTest
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.copy.CatalogueFilter
import fr.amory.libris.library.domain.copy.CatalogueQuery
import fr.amory.libris.library.domain.copy.EditionIdPage
import fr.amory.libris.library.domain.tag.TagName
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired

@JdbcSliceTest
@Suppress("LongParameterList")
class JdbcCatalogueEditionsSearchTest @Autowired constructor(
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
    val tintin = seriesRepository.findOrInsert(Series(SeriesId.new(), "Tintin", BD))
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
  fun `words among a tag find the reader's editions carrying it that the words find`() {
    // Given
    heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1))
    val auxPrises = heldOn(leasBookshelf, edition("Aux prises avec Baggy", "One piece", 2))
    val laSerpeDOr = heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2))
    taggedBy(lea, auxPrises, "à prêter")
    taggedBy(lea, laSerpeDOr, "à prêter")

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("one piece"), null, PAGE_SIZE, carrying("à prêter"))

    // Then
    page shouldBe EditionIdPage(listOf(auxPrises.id), null)
  }

  @Test
  fun `an ISBN among a tag finds the edition of that ISBN carrying it`() {
    // Given
    val laSerpeDOr = heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2, isbn = isbnOf(LA_SERPE_D_OR)))
    taggedBy(lea, laSerpeDOr, "à prêter")

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery(LA_SERPE_D_OR), null, PAGE_SIZE, carrying("à prêter"))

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
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery(LA_SERPE_D_OR), null, PAGE_SIZE, carrying("à prêter"))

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
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("asterik"), null, PAGE_SIZE, carrying("à lire"))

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
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("goths"), null, PAGE_SIZE, carrying("à lire"))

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
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("goths"), null, PAGE_SIZE, carrying("à lire"))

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
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("roman"), after, PAGE_SIZE, carrying("roman"))

    // Then
    page shouldBe EditionIdPage(listOf(romans.getValue(2).id, romans.getValue(3).id), null)
  }

  @Test
  fun `words on a bookshelf find its editions that the words find`() {
    // Given
    val salon = leasSalon()
    heldOn(leasBookshelf, edition("Romance dawn", "One piece", 1))
    val auxPrises = heldOn(salon, edition("Aux prises avec Baggy", "One piece", 2))
    heldOn(salon, edition("La serpe d'or", "Astérix", 2))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("one piece"), null, PAGE_SIZE, onBookshelf(salon))

    // Then
    page shouldBe EditionIdPage(listOf(auxPrises.id), null)
  }

  @Test
  fun `an ISBN on a bookshelf finds no edition without a copy on it`() {
    // Given
    val salon = leasSalon()
    heldOn(leasBookshelf, edition("La serpe d'or", "Astérix", 2, isbn = isbnOf(LA_SERPE_D_OR)))
    heldOn(salon, edition("Astérix et les Goths", "Astérix", 3, isbn = isbnOf(ASTERIX_ET_LES_GOTHS)))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery(LA_SERPE_D_OR), null, PAGE_SIZE, onBookshelf(salon))

    // Then
    page shouldBe EditionIdPage(emptyList(), null, near = false)
  }

  @Test
  fun `words found on another bookshelf of the reader leave the near editions of the bookshelf`() {
    // Given
    val salon = leasSalon()
    heldOn(leasBookshelf, edition("Astérix et les Goths", "Astérix", 3))
    val goth = heldOn(salon, edition("Goth"))

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("goths"), null, PAGE_SIZE, onBookshelf(salon))

    // Then
    page shouldBe EditionIdPage(listOf(goth.id), null, near = true)
  }

  @Test
  fun `words, a tag, a bookshelf and an edition to start after narrow together`() {
    // Given
    val salon = leasSalon()
    val romans = romansHeldOn(salon, 1..4)
    val roman05 = heldOn(leasBookshelf, roman(5))
    listOf(romans.getValue(1), romans.getValue(2), romans.getValue(3), roman05).forEach { taggedBy(lea, it, "roman") }
    val after = romans.getValue(1).id
    val taggedInTheSalon = CatalogueFilter(TagName("roman"), salon.id)

    // When
    val page = catalogueEditions.findPage(lea.id, CatalogueQuery("roman"), after, PAGE_SIZE, taggedInTheSalon)

    // Then
    page shouldBe EditionIdPage(listOf(romans.getValue(2).id, romans.getValue(3).id), null)
  }

  private fun carrying(tag: String): CatalogueFilter =
    CatalogueFilter(TagName(tag))

  private fun onBookshelf(bookshelf: Bookshelf): CatalogueFilter =
    CatalogueFilter(bookshelfId = bookshelf.id)
}

private const val LA_SERPE_D_OR = "9782012101340"
private const val ASTERIX_ET_LES_GOTHS = "9782012101357"
