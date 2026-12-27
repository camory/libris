package fr.amory.libris.bibliography.infrastructure.lookup

import com.github.tomakehurst.wiremock.WireMockServer
import com.github.tomakehurst.wiremock.core.WireMockConfiguration.options
import com.github.tomakehurst.wiremock.http.RequestMethod.GET
import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.ContributionRole.ARTIST
import fr.amory.libris.bibliography.domain.ContributionRole.WRITER
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.Kind.BOOK
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.Language
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.cover.CoverSource.BNF
import fr.amory.libris.bibliography.domain.lookup.CoverCandidate
import fr.amory.libris.bibliography.domain.lookup.EditionPreview
import fr.amory.libris.bibliography.domain.lookup.EditionSourceAnswer.Failed
import fr.amory.libris.bibliography.domain.lookup.EditionSourceAnswer.Known
import fr.amory.libris.bibliography.domain.lookup.EditionSourceAnswer.NothingKnown
import fr.amory.libris.bibliography.fixture.BnfStubs
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.bibliography.fixture.recordedBytes
import io.kotest.matchers.nulls.shouldBeNull
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.AfterAll
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.BeforeAll
import org.junit.jupiter.api.Test
import java.time.Duration
import java.time.Duration.ofMillis
import java.time.Duration.ofSeconds

class BnfSourceTest {
  private val source = BnfSource(server.baseUrl() + SRU, server.baseUrl() + COVERS, TIMEOUT)

  @AfterEach
  fun forgetTheStubs() {
    server.resetAll()
  }

  @Test
  fun `a known ISBN is what the BnF knows about it`() {
    // Given
    bnf.knows(ONE_PIECE)

    // When
    val answer = source.answerFor(isbnOf(ONE_PIECE))

    // Then
    answer shouldBe Known(ONE_PIECE_EDITION, CoverCandidate(BNF, ONE_PIECE_COVER))
  }

  @Test
  fun `a record whose publisher sits in field 214 is what the BnF knows about it`() {
    // Given
    bnf.knows(NERONIA)

    // When
    val answer = source.answerFor(isbnOf(NERONIA))

    // Then
    answer shouldBe Known(
      EditionPreview(
        isbn = isbnOf(NERONIA),
        kind = BD,
        title = "Les Neronia",
        subtitle = null,
        contributions = Contributions.of(
          listOf(
            Contribution("Jean Dufaux", WRITER),
            Contribution("Jérémy", ARTIST),
          ),
        ),
        series = SeriesEntry("Murena", 13),
        collection = null,
        publisher = "Dargaud Benelux",
        publicationYear = 2025,
        language = Language("fr"),
        pageCount = 52,
        summary = null,
      ),
      CoverCandidate(BNF, NERONIA_COVER),
    )
  }

  @Test
  fun `a record with a printer's 214 beside the publisher's takes the publisher's`() {
    // Given
    bnf.knows(LEMURIA)

    // When
    val answer = source.answerFor(isbnOf(LEMURIA))

    // Then
    answer shouldBe Known(
      EditionPreview(
        isbn = isbnOf(LEMURIA),
        kind = BD,
        title = "Lemuria",
        subtitle = null,
        contributions = Contributions.of(
          listOf(
            Contribution("Jean Dufaux", WRITER),
            Contribution("Philippe Delaby", WRITER),
            Contribution("Théo", WRITER),
          ),
        ),
        series = SeriesEntry("Murena", 11),
        collection = null,
        publisher = "Dargaud Benelux",
        publicationYear = 2020,
        language = Language("fr"),
        pageCount = 50,
        summary = null,
      ),
      CoverCandidate(BNF, LEMURIA_COVER),
    )
  }

  @Test
  fun `a provisional record is what the BnF knows about it`() {
    // Given
    bnf.knows(APOTHICAIRE)

    // When
    val answer = source.answerFor(isbnOf(APOTHICAIRE))

    // Then
    answer shouldBe Known(
      EditionPreview(
        isbn = isbnOf(APOTHICAIRE),
        kind = BOOK,
        title = "Les Carnets de l'apothicaire",
        subtitle = null,
        contributions = Contributions.of(listOf(Contribution("Natsu Hyūga", WRITER))),
        series = SeriesEntry("Les Carnets de l'apothicaire", 7),
        collection = null,
        publisher = "Lumen",
        publicationYear = 2026,
        language = Language("fr"),
        pageCount = 348,
        summary = APOTHICAIRE_SUMMARY,
      ),
      CoverCandidate(BNF, APOTHICAIRE_COVER),
    )
  }

  @Test
  fun `a record numbering its tome by digits alone in its title statement is what the BnF knows about it`() {
    // Given
    bnf.knows(DRAGON_QUEST)

    // When
    val answer = source.answerFor(isbnOf(DRAGON_QUEST))

    // Then
    answer shouldBe Known(
      EditionPreview(
        isbn = isbnOf(DRAGON_QUEST),
        kind = BOOK,
        title = "Dragon Quest",
        subtitle = "la quête de Daï",
        contributions = Contributions.of(
          listOf(
            Contribution("Riku Sanjō", WRITER),
            Contribution("Kōji Inada", ARTIST),
          ),
        ),
        series = SeriesEntry("Dragon Quest", 14),
        collection = "Shonen",
        publisher = "Tonkam",
        publicationYear = 2009,
        language = Language("fr"),
        pageCount = 224,
        summary = DRAGON_QUEST_SUMMARY,
      ),
      CoverCandidate(BNF, DRAGON_QUEST_COVER),
    )
  }

  @Test
  fun `a contributor or a series without a name is left out`() {
    // Given
    bnf.answers(BLANK_NAMES, CONTRIBUTOR_AND_SERIES_WITHOUT_A_NAME)

    // When
    val answer = source.answerFor(isbnOf(BLANK_NAMES))

    // Then
    val preview = (answer as Known).preview
    preview.contributions.toList() shouldBe listOf(Contribution("Eiichirō Oda", WRITER))
    preview.series shouldBe null
  }

  @Test
  fun `a person listed under two codes Libris reads as one role is one contribution`() {
    // Given
    bnf.answers(BLANK_NAMES, ONE_PERSON_TWICE)

    // When
    val answer = source.answerFor(isbnOf(BLANK_NAMES))

    // Then
    (answer as Known).preview.contributions.toList() shouldBe listOf(Contribution("Eiichirō Oda", WRITER))
  }

  @Test
  fun `the publisher is the 214 the second indicator marks, wherever it sits`() {
    // Given
    bnf.answers(PRINTER_FIRST, PRINTER_BEFORE_PUBLISHER)

    // When
    val answer = source.answerFor(isbnOf(PRINTER_FIRST))

    // Then
    answer shouldBe Known(
      EditionPreview(
        isbn = isbnOf(PRINTER_FIRST),
        kind = BOOK,
        title = "Un livre",
        subtitle = null,
        contributions = Contributions.of(emptyList()),
        series = null,
        collection = null,
        publisher = "Dargaud Benelux",
        publicationYear = null,
        language = null,
        pageCount = null,
        summary = null,
      ),
      null,
    )
  }

  @Test
  fun `a record without pages and year gives neither`() {
    // Given
    bnf.partiallyKnows(ONE_PIECE)

    // When
    val answer = source.answerFor(isbnOf(ONE_PIECE))

    // Then
    answer shouldBe Known(
      ONE_PIECE_EDITION.copy(publicationYear = null, pageCount = null),
      CoverCandidate(BNF, ONE_PIECE_COVER),
    )
  }

  @Test
  fun `an ISBN the BnF does not know is nothing known`() {
    // Given
    bnf.doesNotKnow(UNKNOWN)

    // When
    val answer = source.answerFor(isbnOf(UNKNOWN))

    // Then
    answer shouldBe NothingKnown
  }

  @Test
  fun `a BnF that fails is a failure`() {
    // Given
    bnf.fails()

    // When
    val answer = source.answerFor(isbnOf(ONE_PIECE))

    // Then
    answer shouldBe Failed
  }

  @Test
  fun `an answer that cannot be read is a failure`() {
    // Given
    bnf.answersUnreadably(ONE_PIECE)

    // When
    val answer = source.answerFor(isbnOf(ONE_PIECE))

    // Then
    answer shouldBe Failed
  }

  @Test
  fun `a BnF that answers past the timeout is a failure`() {
    // Given
    bnf.answersTooLate(ONE_PIECE)

    // When
    val answer = source.answerFor(isbnOf(ONE_PIECE))

    // Then
    answer shouldBe Failed
  }

  @Test
  fun `looking up an ISBN sends one search on the SRU endpoint`() {
    // Given
    bnf.knows(ONE_PIECE)

    // When
    source.answerFor(isbnOf(ONE_PIECE))

    // Then
    val request = server.allServeEvents.map { it.request }.single()
    request.method shouldBe GET
    request.url.substringBefore("?") shouldBe SRU
    request.queryParameter("version").values() shouldBe listOf("1.2")
    request.queryParameter("operation").values() shouldBe listOf("searchRetrieve")
    request.queryParameter("recordSchema").values() shouldBe listOf("unimarcxchange")
    request.queryParameter("maximumRecords").values() shouldBe listOf("1")
    request.queryParameter("query").values() shouldBe
      listOf("""bib.isbn all "$ONE_PIECE" or bib.isbn all "$ONE_PIECE_TEN"""")
  }

  @Test
  fun `an ISBN that does not start with 978 is searched on its thirteen digits alone`() {
    // Given
    bnf.fails()

    // When
    source.answerFor(isbnOf(WITHOUT_A_TEN))

    // Then
    val request = server.allServeEvents.map { it.request }.single()
    request.queryParameter("query").values() shouldBe listOf("""bib.isbn all "$WITHOUT_A_TEN"""")
  }

  @Test
  fun `a known ISBN's picture is fetched with the media type it was served with`() {
    // Given
    bnf.knows(NERONIA)
    bnf.hasCover(TALL_JPEG, "image/png")

    // When
    val cover = source.coverFor(isbnOf(NERONIA))

    // Then
    cover.shouldNotBeNull()
    cover.mediaType shouldBe "image/png"
    cover.bytes shouldBe TALL_JPEG
  }

  @Test
  fun `fetching a picture sends one search, then asks the covers address once with the record's ark`() {
    // Given
    bnf.knows(NERONIA)
    bnf.hasCover(TALL_JPEG)

    // When
    source.coverFor(isbnOf(NERONIA))

    // Then
    server.allServeEvents.size shouldBe 2
    val (search, picture) = server.allServeEvents.map { it.request }.sortedBy { it.loggedDate }
    search.url.substringBefore("?") shouldBe SRU
    picture.url.substringBefore("?") shouldBe COVERS
    picture.queryParameter("appName").values() shouldBe listOf("NE")
    picture.queryParameter("idArk").values() shouldBe listOf("ark:/12148/cb486302521")
    picture.queryParameter("couverture").values() shouldBe listOf("1")
  }

  @Test
  fun `a picture the BnF fails to serve is no cover`() {
    // Given
    bnf.knows(NERONIA)
    bnf.hasNoCover()

    // When
    val cover = source.coverFor(isbnOf(NERONIA))

    // Then
    cover.shouldBeNull()
  }

  @Test
  fun `an ISBN the BnF does not know is no cover, the covers address never asked`() {
    // Given
    bnf.doesNotKnow(UNKNOWN)
    bnf.hasCover(TALL_JPEG)

    // When
    val cover = source.coverFor(isbnOf(UNKNOWN))

    // Then
    cover.shouldBeNull()
    bnf.coverRequests() shouldBe 0
  }

  private companion object {
    const val ONE_PIECE = "9782723488525"
    const val ONE_PIECE_TEN = "2723488527"
    const val NERONIA = "9782505125990"
    const val LEMURIA = "9782505083399"
    const val APOTHICAIRE = "9782371025219"
    const val DRAGON_QUEST = "9782845808461"
    const val PRINTER_FIRST = "9782999999992"
    const val UNKNOWN = "9782000000013"
    const val WITHOUT_A_TEN = "9791000000008"
    const val SRU = "/api/SRU"
    const val COVERS = "/couverture"
    const val ONE_PIECE_COVER =
      "https://catalogue.bnf.fr/couverture?&appName=NE&idArk=ark:/12148/cb43636708p&couverture=1"
    const val NERONIA_COVER =
      "https://catalogue.bnf.fr/couverture?&appName=NE&idArk=ark:/12148/cb486302521&couverture=1"
    const val LEMURIA_COVER =
      "https://catalogue.bnf.fr/couverture?&appName=NE&idArk=ark:/12148/cb46810645h&couverture=1"
    const val APOTHICAIRE_COVER =
      "https://catalogue.bnf.fr/couverture?&appName=NE&idArk=ark:/12148/cb48801192z&couverture=1"
    const val APOTHICAIRE_SUMMARY =
      "Une jeune apothicaire face aux arcanes du pouvoir impérial La capitale ne parle plus que " +
        "de go depuis que Lacan a publié un livre sur ce jeu. On dit même que le stratège va " +
        "organiser un tournoi ouvert à tous et qu'il est prêt à exaucer le vSu le plus cher de " +
        "celui qui réussira à le battre. La rumeur est parvenue aux oreilles de Jinshi, qui compte " +
        "bien en profiter. Mais loin de cette agitation, dans les coulisses du pouvoir, " +
        "l'inquiétude ne cesse de croître. Le prince impérial a reçu des rapports alarmants faisant " +
        "état de récoltes dévastées par une invasion de criquets. Avec l'aide précieuse de Mao Mao, " +
        "toujours aussi accaparée par les affaires de la cour, arrivera-t-il à endiguer ce fléau ? " +
        "Découvrez la face cachée du saint des saints de la cité impériale ! Dans ce monde de " +
        "femmes régi par les hommes, Mao Mao aura besoin de toute sa sagacité et de tout son savoir " +
        "pour démêler les intrigues de cour... Phénoménal succès de librairie au Japon désormais " +
        "adapté pour le petit écran, ce roman permet de découvrir une période de l'histoire " +
        "fascinante et une héroïne incroyablement attachante."
    const val DRAGON_QUEST_COVER =
      "https://catalogue.bnf.fr/couverture?&appName=NE&idArk=ark:/12148/cb434739456&couverture=1"
    const val DRAGON_QUEST_SUMMARY =
      "C'est en fait Zamza, le fils de Zaboera, qui a organisé le tournoi de Romos afin de réunir " +
        "tous les ennemis potentiels de l'armée du Mal en un seul lieu et s'en débarrasser. Zamza se " +
        "transforme en créature maléfique et s'apprête à affronter Daï avec à la fois des monstres " +
        "puissants et ses capacités magiques hors norme."
    const val BLANK_NAMES = "9782723489898"
    val CONTRIBUTOR_AND_SERIES_WITHOUT_A_NAME = """
            <srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/">
            <mxc:record xmlns:mxc="info:lc/xmlns/marcxchange-v2">
            <mxc:datafield tag="200" ind1="1" ind2=" ">
            <mxc:subfield code="a">Aux prises avec Baggy et ses hommes</mxc:subfield>
            </mxc:datafield>
            <mxc:datafield tag="461" ind1=" " ind2=" ">
            <mxc:subfield code="t"> </mxc:subfield>
            <mxc:subfield code="v">2</mxc:subfield>
            </mxc:datafield>
            <mxc:datafield tag="700" ind1=" " ind2="|">
            <mxc:subfield code="a"> </mxc:subfield>
            <mxc:subfield code="4">070</mxc:subfield>
            </mxc:datafield>
            <mxc:datafield tag="700" ind1=" " ind2="|">
            <mxc:subfield code="a">Oda</mxc:subfield>
            <mxc:subfield code="b">Eiichirō</mxc:subfield>
            <mxc:subfield code="4">070</mxc:subfield>
            </mxc:datafield>
            </mxc:record>
            </srw:searchRetrieveResponse>
    """.trimIndent()
    val ONE_PERSON_TWICE = """
            <srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/">
            <mxc:record xmlns:mxc="info:lc/xmlns/marcxchange-v2">
            <mxc:datafield tag="200" ind1="1" ind2=" ">
            <mxc:subfield code="a">Aux prises avec Baggy et ses hommes</mxc:subfield>
            </mxc:datafield>
            <mxc:datafield tag="700" ind1=" " ind2="|">
            <mxc:subfield code="a">Oda</mxc:subfield>
            <mxc:subfield code="b">Eiichirō</mxc:subfield>
            <mxc:subfield code="4">070</mxc:subfield>
            </mxc:datafield>
            <mxc:datafield tag="702" ind1=" " ind2="|">
            <mxc:subfield code="a">Oda</mxc:subfield>
            <mxc:subfield code="b">Eiichirō</mxc:subfield>
            <mxc:subfield code="4">080</mxc:subfield>
            </mxc:datafield>
            </mxc:record>
            </srw:searchRetrieveResponse>
    """.trimIndent()
    val PRINTER_BEFORE_PUBLISHER = """
            <srw:searchRetrieveResponse xmlns:srw="http://www.loc.gov/zing/srw/">
            <mxc:record xmlns:mxc="info:lc/xmlns/marcxchange-v2">
            <mxc:datafield tag="200" ind1="1" ind2=" ">
            <mxc:subfield code="a">Un livre</mxc:subfield>
            </mxc:datafield>
            <mxc:datafield tag="214" ind1=" " ind2="3">
            <mxc:subfield code="c">Impr. PPO graphic</mxc:subfield>
            </mxc:datafield>
            <mxc:datafield tag="214" ind1=" " ind2="0">
            <mxc:subfield code="c">Dargaud Benelux</mxc:subfield>
            </mxc:datafield>
            </mxc:record>
            </srw:searchRetrieveResponse>
    """.trimIndent()
    val ONE_PIECE_EDITION = EditionPreview(
      isbn = isbnOf(ONE_PIECE),
      kind = MANGA,
      title = "Romance dawn",
      subtitle = "à l'aube d'une grande aventure",
      contributions = Contributions.of(listOf(Contribution("Eiichirō Oda", WRITER))),
      series = SeriesEntry("One piece", 1),
      collection = "Shonen manga",
      publisher = "Glénat",
      publicationYear = 2013,
      language = Language("fr"),
      pageCount = 203,
      summary = null,
    )
    val TALL_JPEG = recordedBytes("covers/tall.jpg")
    val TIMEOUT: Duration = ofMillis(200)
    val WARM_UP_TIMEOUT: Duration = ofSeconds(20)
    val server = WireMockServer(options().dynamicPort())
    val bnf = BnfStubs(server)

    @BeforeAll
    @JvmStatic
    fun startWireMock() {
      server.start()
      bnf.knows(ONE_PIECE)
      BnfSource(server.baseUrl() + SRU, server.baseUrl() + COVERS, WARM_UP_TIMEOUT).answerFor(isbnOf(ONE_PIECE))
      server.resetAll()
    }

    @AfterAll
    @JvmStatic
    fun stopWireMock() {
      server.stop()
    }
  }
}
