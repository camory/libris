package fr.amory.libris.scenario

import fr.amory.libris.bibliography.fixture.BnfStubs
import fr.amory.libris.bibliography.fixture.InventaireStubs
import fr.amory.libris.bibliography.fixture.LeslibrairesStubs
import fr.amory.libris.bibliography.fixture.OpenLibraryStubs
import fr.amory.libris.bibliography.fixture.recordedBytes
import fr.amory.libris.scenario.dsl.Author
import fr.amory.libris.scenario.dsl.Libris
import fr.amory.libris.scenario.dsl.NewEdition
import fr.amory.libris.scenario.dsl.awaitsCoverOf
import fr.amory.libris.scenario.dsl.hasAdded
import fr.amory.libris.scenario.dsl.views
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Disabled
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.MediaType
import org.springframework.http.MediaType.IMAGE_JPEG
import org.springframework.http.MediaType.parseMediaType

@ScenarioTest
class BookshopCoverScenarios @Autowired constructor(
  private val libris: Libris,
  private val bnf: BnfStubs,
  private val openLibrary: OpenLibraryStubs,
  private val inventaire: InventaireStubs,
  private val leslibraires: LeslibrairesStubs) {

  @Test
  fun `S1 The bookshop gives the cover the first source lacks`() {
    // Given
    val tom = libris.reader("tom", "Tom")
    inventaire.doesNotKnow(LES_NERONIA)
    leslibraires.hasPage(LES_NERONIA, SMALL_WEBP)
    openLibrary.hasCover(LES_NERONIA, TALL_JPEG)
    bnf.knows(LES_NERONIA)
    bnf.hasCover(TALL_JPEG)
    tom.hasAdded(lesNeronia(), to = tom.defaultBookshelf)

    // When
    val cover = tom.awaitsCoverOf(LES_NERONIA)

    // Then
    tom.views(cover).value.format shouldBe WEBP
    leslibraires.pageRequests(LES_NERONIA) shouldBe 1
    openLibrary.coverRequests(LES_NERONIA) shouldBe 0
    bnf.coverRequests() shouldBe 0
  }

  @Test
  fun `S2 A page that gives no cover sends the worker on, the page of another ISBN`() {
    // Given
    val zoe = libris.reader("zoe", "Zoé")
    inventaire.doesNotKnow(LES_NERONIA)
    leslibraires.hasThePageOfAnotherIsbn(LES_NERONIA, SMALL_WEBP)
    openLibrary.hasCover(LES_NERONIA, TALL_JPEG)
    bnf.knows(LES_NERONIA)
    bnf.hasCover(TALL_JPEG)
    zoe.hasAdded(lesNeronia(), to = zoe.defaultBookshelf)

    // When
    val cover = zoe.awaitsCoverOf(LES_NERONIA)

    // Then
    zoe.views(cover).value.format shouldBe IMAGE_JPEG
    leslibraires.pageRequests(LES_NERONIA) shouldBe 1
    openLibrary.coverRequests(LES_NERONIA) shouldBe 1
    bnf.coverRequests() shouldBe 0
  }

  @Test
  fun `S2 A page that gives no cover sends the worker on, a page with no picture`() {
    // Given
    val eve = libris.reader("eve", "Ève")
    inventaire.doesNotKnow(LES_NERONIA)
    leslibraires.hasPageWithoutPicture(LES_NERONIA)
    openLibrary.hasCover(LES_NERONIA, TALL_JPEG)
    bnf.knows(LES_NERONIA)
    bnf.hasCover(TALL_JPEG)
    eve.hasAdded(lesNeronia(), to = eve.defaultBookshelf)

    // When
    val cover = eve.awaitsCoverOf(LES_NERONIA)

    // Then
    eve.views(cover).value.format shouldBe IMAGE_JPEG
    leslibraires.pageRequests(LES_NERONIA) shouldBe 1
    openLibrary.coverRequests(LES_NERONIA) shouldBe 1
    bnf.coverRequests() shouldBe 0
  }

  @Test
  fun `S2 A page that gives no cover sends the worker on, an unknown ISBN`() {
    // Given
    val lea = libris.reader("lea", "Léa")
    inventaire.doesNotKnow(LES_NERONIA)
    leslibraires.doesNotKnow(LES_NERONIA)
    openLibrary.hasCover(LES_NERONIA, TALL_JPEG)
    bnf.knows(LES_NERONIA)
    bnf.hasCover(TALL_JPEG)
    lea.hasAdded(lesNeronia(), to = lea.defaultBookshelf)

    // When
    val cover = lea.awaitsCoverOf(LES_NERONIA)

    // Then
    lea.views(cover).value.format shouldBe IMAGE_JPEG
    leslibraires.pageRequests(LES_NERONIA) shouldBe 1
    openLibrary.coverRequests(LES_NERONIA) shouldBe 1
    bnf.coverRequests() shouldBe 0
  }

  @Test
  fun `S2 A page that gives no cover sends the worker on, an error of the site`() {
    // Given
    val hugo = libris.reader("hugo", "Hugo")
    inventaire.doesNotKnow(LES_NERONIA)
    leslibraires.fails()
    openLibrary.hasCover(LES_NERONIA, TALL_JPEG)
    bnf.knows(LES_NERONIA)
    bnf.hasCover(TALL_JPEG)
    hugo.hasAdded(lesNeronia(), to = hugo.defaultBookshelf)

    // When
    val cover = hugo.awaitsCoverOf(LES_NERONIA)

    // Then
    hugo.views(cover).value.format shouldBe IMAGE_JPEG
    leslibraires.pageRequests(LES_NERONIA) shouldBe 1
    openLibrary.coverRequests(LES_NERONIA) shouldBe 1
    bnf.coverRequests() shouldBe 0
  }

  @Test
  @Disabled("bookshop-cover")
  fun `S4 A page the site refuses is asked again, refused once`() {
    // Given
    val nina = libris.reader("nina", "Nina")
    inventaire.doesNotKnow(LES_NERONIA)
    leslibraires.refusesThenHasPage(LES_NERONIA, times = 1, SMALL_WEBP)
    openLibrary.hasCover(LES_NERONIA, TALL_JPEG)
    bnf.knows(LES_NERONIA)
    bnf.hasCover(TALL_JPEG)
    nina.hasAdded(lesNeronia(), to = nina.defaultBookshelf)

    // When
    val cover = nina.awaitsCoverOf(LES_NERONIA)

    // Then
    nina.views(cover).value.format shouldBe WEBP
    leslibraires.pageRequests(LES_NERONIA) shouldBe 2
    openLibrary.coverRequests(LES_NERONIA) shouldBe 0
    bnf.coverRequests() shouldBe 0
  }

  @Test
  @Disabled("bookshop-cover")
  fun `S4 A page the site refuses is asked again, refused five times in a row`() {
    // Given
    val paul = libris.reader("paul", "Paul")
    inventaire.doesNotKnow(LES_NERONIA)
    leslibraires.refuses()
    openLibrary.hasCover(LES_NERONIA, TALL_JPEG)
    bnf.knows(LES_NERONIA)
    bnf.hasCover(TALL_JPEG)
    paul.hasAdded(lesNeronia(), to = paul.defaultBookshelf)

    // When
    val cover = paul.awaitsCoverOf(LES_NERONIA)

    // Then
    paul.views(cover).value.format shouldBe IMAGE_JPEG
    leslibraires.pageRequests(LES_NERONIA) shouldBe 5
    openLibrary.coverRequests(LES_NERONIA) shouldBe 1
    bnf.coverRequests() shouldBe 0
  }

  private companion object {
    const val LES_NERONIA = "9782505125990"
    val WEBP: MediaType = parseMediaType("image/webp")
    val TALL_JPEG = recordedBytes("covers/tall.jpg")
    val SMALL_WEBP = recordedBytes("covers/small.webp")

    fun lesNeronia() =
      NewEdition(
        isbn13 = LES_NERONIA,
        kind = "BD",
        title = "Les Neronia",
        contributions = listOf(Author("Jean Dufaux", "WRITER"), Author("Jérémy", "ARTIST")),
        language = "fr",
        coverSource = null,
      )
  }
}
