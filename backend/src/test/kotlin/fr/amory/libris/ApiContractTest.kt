package fr.amory.libris

import dev.contracteer.verifier.junit.ContracteerServerPort
import dev.contracteer.verifier.junit.ContracteerTest
import fr.amory.libris.bibliography.application.cover.FindCover
import fr.amory.libris.bibliography.application.edition.EditionDetails
import fr.amory.libris.bibliography.application.edition.ListAuthorNames
import fr.amory.libris.bibliography.application.edition.NewEdition
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.Found
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.Held
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.SourcesUnavailable
import fr.amory.libris.bibliography.application.lookup.EditionLookupResult.UnknownIsbn
import fr.amory.libris.bibliography.application.lookup.HeldPreview
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.NoPhotoScan
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.PhotoScanUnavailable
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.Scanned
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.TooManyPhotos
import fr.amory.libris.bibliography.application.series.ListSeriesNameKinds
import fr.amory.libris.bibliography.application.series.ListSeriesNames
import fr.amory.libris.bibliography.application.series.SeriesNameKinds
import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.ContributionRole.ARTIST
import fr.amory.libris.bibliography.domain.ContributionRole.WRITER
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.Kind.BOOK
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.Language
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.cover.CoverName
import fr.amory.libris.bibliography.domain.cover.CoverSource.INVENTAIRE
import fr.amory.libris.bibliography.domain.cover.CoverSource.OPEN_LIBRARY
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.lookup.CoverCandidate
import fr.amory.libris.bibliography.domain.lookup.CoverCandidates
import fr.amory.libris.bibliography.domain.lookup.EditionPreview
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesVolume
import fr.amory.libris.bibliography.fixture.MURENA_14_COVER_ON_OFFER
import fr.amory.libris.bibliography.fixture.MURENA_14_SCANNED
import fr.amory.libris.bibliography.fixture.coverOf
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.bibliography.fixture.recordedBytes
import fr.amory.libris.fixture.WebSliceTest
import fr.amory.libris.library.application.AddCopyOfHeldEdition
import fr.amory.libris.library.application.AddCopyResult
import fr.amory.libris.library.application.AddCopyResult.Added
import fr.amory.libris.library.application.AddCopyResult.NotAnOwner
import fr.amory.libris.library.application.AddCopyToBookshelf
import fr.amory.libris.library.application.AddMemberResult
import fr.amory.libris.library.application.AddMemberResult.AlreadyAMember
import fr.amory.libris.library.application.AddMemberResult.UnknownReader
import fr.amory.libris.library.application.AddMemberToBookshelf
import fr.amory.libris.library.application.BookshelfMember
import fr.amory.libris.library.application.ChooseDefaultBookshelf
import fr.amory.libris.library.application.ChooseDefaultResult
import fr.amory.libris.library.application.ChooseDefaultResult.Chosen
import fr.amory.libris.library.application.CopyOnBookshelf
import fr.amory.libris.library.application.CreateBookshelf
import fr.amory.libris.library.application.CreateBookshelfResult.Created
import fr.amory.libris.library.application.CreateBookshelfResult.NameTaken
import fr.amory.libris.library.application.FindBookshelf
import fr.amory.libris.library.application.FindBookshelfResult
import fr.amory.libris.library.application.FindDefaultBookshelf
import fr.amory.libris.library.application.ListReaderBookshelves
import fr.amory.libris.library.application.ListReaders
import fr.amory.libris.library.application.ReaderBookshelf
import fr.amory.libris.library.application.ReadersView
import fr.amory.libris.library.application.RemoveCopy
import fr.amory.libris.library.application.RemoveCopyResult.NoSuchCopy
import fr.amory.libris.library.application.RemoveCopyResult.Removed
import fr.amory.libris.library.application.WelcomeReader
import fr.amory.libris.library.application.catalogue.BrowseCatalogue
import fr.amory.libris.library.application.catalogue.CataloguePage
import fr.amory.libris.library.application.catalogue.CatalogueSeries
import fr.amory.libris.library.application.catalogue.FindCatalogueEdition
import fr.amory.libris.library.application.catalogue.FindCatalogueEditionResult
import fr.amory.libris.library.application.catalogue.FindCatalogueSeries
import fr.amory.libris.library.application.catalogue.FindCatalogueSeriesResult
import fr.amory.libris.library.application.catalogue.HeldEdition
import fr.amory.libris.library.application.catalogue.ListCatalogueSeries
import fr.amory.libris.library.application.catalogue.ListLatestEditions
import fr.amory.libris.library.application.catalogue.ReaderReading
import fr.amory.libris.library.application.catalogue.SaveEdition
import fr.amory.libris.library.application.catalogue.SaveEditionResult
import fr.amory.libris.library.application.lookup.IsbnLookup
import fr.amory.libris.library.application.lookup.LookupIsbnForReader
import fr.amory.libris.library.application.photoscan.PhotoScan
import fr.amory.libris.library.application.photoscan.ScanPhotosForReader
import fr.amory.libris.library.application.reading.ListReadings
import fr.amory.libris.library.application.reading.SetReading
import fr.amory.libris.library.application.reading.SetReadingResult
import fr.amory.libris.library.application.reading.SetReadingResult.Forgotten
import fr.amory.libris.library.application.reading.SetReadingResult.Kept
import fr.amory.libris.library.application.tag.ListTagNames
import fr.amory.libris.library.application.tag.SetTags
import fr.amory.libris.library.application.tag.SetTagsResult
import fr.amory.libris.library.application.tag.Tag
import fr.amory.libris.library.application.wish.ListWishes
import fr.amory.libris.library.application.wish.ReaderWish
import fr.amory.libris.library.application.wish.WishEdition
import fr.amory.libris.library.application.wish.WishEditionResult
import fr.amory.libris.library.application.wish.WishEditionResult.Wished
import fr.amory.libris.library.application.wish.WishNewEdition
import fr.amory.libris.library.application.wish.WishedBy
import fr.amory.libris.library.application.wish.WishedEdition
import fr.amory.libris.library.application.wish.Wishes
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
import fr.amory.libris.library.domain.reading.ReadingState.READING
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.wish.Wish
import fr.amory.libris.library.domain.wish.WishId
import fr.amory.libris.library.fixture.bookshelfOf
import fr.amory.libris.library.fixture.bookshelfOwnedBy
import fr.amory.libris.library.fixture.readerNamed
import jakarta.servlet.Filter
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletRequestWrapper
import org.mockito.ArgumentMatchers.any
import org.mockito.ArgumentMatchers.argThat
import org.mockito.ArgumentMatchers.eq
import org.mockito.BDDMockito.given
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.boot.test.web.server.LocalServerPort
import org.springframework.boot.web.servlet.FilterRegistrationBean
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Import
import org.springframework.core.Ordered
import java.time.Instant
import java.util.UUID

@WebSliceTest
@Import(ApiContractTest.FixedReaderHeaders::class)
@Suppress("LongParameterList")
class ApiContractTest @Autowired constructor(
  @field:ContracteerServerPort @param:LocalServerPort val serverPort: Int,
  private val welcomeReader: WelcomeReader,
  private val lookupIsbnForReader: LookupIsbnForReader,
  private val findDefaultBookshelf: FindDefaultBookshelf,
  private val addCopyToBookshelf: AddCopyToBookshelf,
  private val browseCatalogue: BrowseCatalogue,
  private val findCover: FindCover,
  private val listReaderBookshelves: ListReaderBookshelves,
  private val createBookshelf: CreateBookshelf,
  private val findBookshelf: FindBookshelf,
  private val listReaders: ListReaders,
  private val addMemberToBookshelf: AddMemberToBookshelf,
  private val chooseDefaultBookshelf: ChooseDefaultBookshelf,
  private val listCatalogueSeries: ListCatalogueSeries,
  private val findCatalogueSeries: FindCatalogueSeries,
  private val findCatalogueEdition: FindCatalogueEdition,
  private val listSeriesNames: ListSeriesNames,
  private val listSeriesNameKinds: ListSeriesNameKinds,
  private val listAuthorNames: ListAuthorNames,
  private val removeCopy: RemoveCopy,
  private val saveEdition: SaveEdition,
  private val setReading: SetReading,
  private val listReadings: ListReadings,
  private val setTags: SetTags,
  private val listTagNames: ListTagNames,
  private val listLatestEditions: ListLatestEditions,
  private val scanPhotosForReader: ScanPhotosForReader,
  private val wishEdition: WishEdition,
  private val wishNewEdition: WishNewEdition,
  private val listWishes: ListWishes,
  private val addCopyOfHeldEdition: AddCopyOfHeldEdition) {
  @ContracteerTest(openApiDoc = "https://raw.githubusercontent.com/camory/libris-api/v1.4.0/openapi.yaml")
  fun `the API matches the contract`() {
    contracteerIsWelcomed()
    isbnLookupsAnswer()
    addingAnEditionAnswers()
    catalogueAnswers()
    coversAnswer()
    bookshelvesAnswer()
    creatingABookshelfAnswers()
    findingABookshelfAnswers()
    readersAnswer()
    addingAMemberAnswers()
    choosingTheDefaultAnswers()
    seriesAnswer()
    findingASeriesAnswers()
    findingAnEditionAnswers()
    seriesNamesAnswer()
    seriesNameKindsAnswer()
    authorNamesAnswer()
    removingACopyAnswers()
    savingAnEditionAnswers()
    settingAReadingAnswers()
    listingReadingsAnswers()
    settingTagsAnswers()
    tagNamesAnswer()
    latestEditionsAnswer()
    photoScansAnswer()
    wishingAHeldEditionAnswers()
    wishingANewEditionAnswers()
    wishesAnswer()
    addingAHeldEditionAnswers()
  }

  private fun contracteerIsWelcomed() {
    given(welcomeReader("contracteer", "contracteer@amory.fr", "Contracteer")).willReturn(CONTRACTEER)
    given(findDefaultBookshelf(CONTRACTEER)).willReturn(CONTRACTEER_BOOKSHELF)
  }

  private fun isbnLookupsAnswer() {
    given(lookupIsbnForReader(CONTRACTEER.id, isbnOf("9782723488525")))
      .willReturn(noCopy(Found(ASTERIX_1, ASTERIX_1_COVERS)))
    given(lookupIsbnForReader(CONTRACTEER.id, isbnOf("9782000000013"))).willReturn(noCopy(UnknownIsbn))
    given(lookupIsbnForReader(CONTRACTEER.id, isbnOf("9791000000008"))).willReturn(noCopy(SourcesUnavailable))
    given(lookupIsbnForReader(CONTRACTEER.id, isbnOf("9782723489898")))
      .willReturn(
        IsbnLookup(
          Held(HeldPreview(EditionId.new(), ASTERIX_1, ASTERIX_1_COVER)),
          listOf(COPY_OF_ASTERIX_1),
          ReadersView(
            CONTRACTEERS_READING,
            listOf(EVES_READING),
            CONTRACTEERS_AND_EVES_TAGS,
            CONTRACTEERS_WISH,
            listOf(EVES_WISH),
          ),
        ),
      )
  }

  private fun addingAnEditionAnswers() {
    given(addCopyToBookshelf(CONTRACTEER.id, CONTRACTEER_BOOKSHELF.id, NEW_ONE_PIECE_1))
      .willReturn(
        Added(
          CONTRACTEER_COPY,
          EditionId.new(),
          ReadersView(
            CONTRACTEERS_READING,
            listOf(EVES_READING),
            CONTRACTEERS_AND_EVES_TAGS,
            CONTRACTEERS_WISH,
            listOf(EVES_WISH),
          ),
        ),
      )
    given(addCopyToBookshelf(CONTRACTEER.id, NOT_MINE, NEW_ONE_PIECE_1))
      .willReturn(NotAnOwner)
  }

  private fun catalogueAnswers() {
    given(browseCatalogue(ReaderId(eq(CONTRACTEER.id.value) ?: CONTRACTEER.id.value), any(), any(), any(), any()))
      .willReturn(CataloguePage(listOf(ASTERIX_1_HELD), null, near = false))
  }

  private fun coversAnswer() {
    given(findCover(CoverName(any() ?: NO_COVER)))
      .willReturn(coverOf("image/jpeg", recordedBytes("covers/tall.jpg")))
    given(findCover(CoverName(eq(NO_COVER) ?: NO_COVER))).willReturn(null)
  }

  private fun bookshelvesAnswer() {
    given(listReaderBookshelves(CONTRACTEER))
      .willReturn(listOf(ReaderBookshelf(CONTRACTEER_BOOKSHELF.id, CONTRACTEER_BOOKSHELF.name.value, OWNER)))
  }

  private fun creatingABookshelfAnswers() {
    given(createBookshelf(ReaderId(eq(CONTRACTEER.id.value) ?: CONTRACTEER.id.value), BookshelfName(any() ?: "Salon")))
      .willReturn(Created(FAMILIALE))
    given(createBookshelf(CONTRACTEER.id, BookshelfName("Salon"))).willReturn(NameTaken)
  }

  private fun findingABookshelfAnswers() {
    val contracteer = ReaderId(eq(CONTRACTEER.id.value) ?: CONTRACTEER.id.value)
    given(findBookshelf(contracteer, BookshelfId(any() ?: NOT_MINE.value)))
      .willReturn(FindBookshelfResult.Found(CONTRACTEER_BOOKSHELF, listOf(CONTRACTEER_AS_OWNER)))
    given(findBookshelf(CONTRACTEER.id, NOT_MINE)).willReturn(FindBookshelfResult.NoSuchBookshelf)
  }

  private fun readersAnswer() {
    given(listReaders()).willReturn(listOf(CONTRACTEER))
  }

  private fun addingAMemberAnswers() {
    val contracteer = ReaderId(eq(CONTRACTEER.id.value) ?: CONTRACTEER.id.value)
    given(addMemberToBookshelf(contracteer, BookshelfId(any() ?: NOT_MINE.value), any() ?: EVE_AS_VIEWER))
      .willReturn(AddMemberResult.Added(BookshelfMember(EVE_AS_VIEWER.readerId, "Eve", VIEWER)))
    given(addMemberToBookshelf(CONTRACTEER.id, CONTRACTEER_BOOKSHELF.id, UNKNOWN_AS_VIEWER)).willReturn(UnknownReader)
    given(addMemberToBookshelf(CONTRACTEER.id, NOT_MINE, EVE_AS_VIEWER)).willReturn(AddMemberResult.NoSuchBookshelf)
    given(addMemberToBookshelf(CONTRACTEER.id, CONTRACTEER_BOOKSHELF.id, TOPHE_AS_OWNER)).willReturn(AlreadyAMember)
  }

  private fun choosingTheDefaultAnswers() {
    given(chooseDefaultBookshelf(eq(CONTRACTEER) ?: CONTRACTEER, BookshelfId(any() ?: NOT_MINE.value)))
      .willReturn(Chosen)
    given(chooseDefaultBookshelf(CONTRACTEER, NOT_MINE)).willReturn(ChooseDefaultResult.NoSuchBookshelf)
  }

  private fun seriesAnswer() {
    given(listCatalogueSeries(ReaderId(eq(CONTRACTEER.id.value) ?: CONTRACTEER.id.value), any()))
      .willReturn(listOf(ASTERIX_IN_MY_CATALOGUE))
  }

  private fun findingASeriesAnswers() {
    val contracteer = ReaderId(eq(CONTRACTEER.id.value) ?: CONTRACTEER.id.value)
    given(findCatalogueSeries(contracteer, SeriesId(any() ?: NOT_IN_MY_CATALOGUE.value)))
      .willReturn(FindCatalogueSeriesResult.Found(ASTERIX_IN_MY_CATALOGUE, listOf(ASTERIX_1_HELD)))
    given(findCatalogueSeries(CONTRACTEER.id, NOT_IN_MY_CATALOGUE)).willReturn(FindCatalogueSeriesResult.NoSuchSeries)
  }

  private fun findingAnEditionAnswers() {
    val contracteer = ReaderId(eq(CONTRACTEER.id.value) ?: CONTRACTEER.id.value)
    given(findCatalogueEdition(contracteer, EditionId(any() ?: EDITION_NOT_IN_MY_CATALOGUE.value)))
      .willReturn(
        FindCatalogueEditionResult.Found(
          ASTERIX_1_HELD,
          ReadersView(null, listOf(EVES_READING), CONTRACTEERS_AND_EVES_TAGS, CONTRACTEERS_WISH, listOf(EVES_WISH)),
        ),
      )
    given(findCatalogueEdition(CONTRACTEER.id, EDITION_NOT_IN_MY_CATALOGUE))
      .willReturn(FindCatalogueEditionResult.NoSuchEdition)
  }

  private fun seriesNamesAnswer() {
    given(listSeriesNames()).willReturn(listOf("Astérix", "One piece"))
  }

  private fun seriesNameKindsAnswer() {
    given(listSeriesNameKinds()).willReturn(listOf(SeriesNameKinds("One piece", setOf(MANGA, BOOK))))
  }

  private fun authorNamesAnswer() {
    given(listAuthorNames()).willReturn(listOf("Albert Uderzo", "René Goscinny"))
  }

  private fun removingACopyAnswers() {
    val contracteer = ReaderId(eq(CONTRACTEER.id.value) ?: CONTRACTEER.id.value)
    given(removeCopy(contracteer, CopyId(any() ?: MY_COPY.value))).willReturn(Removed)
    given(removeCopy(CONTRACTEER.id, NOT_MY_COPY)).willReturn(NoSuchCopy)
  }

  private fun savingAnEditionAnswers() {
    given(saveEdition(CONTRACTEER.id, ONE_PIECE_2, EDIT_ONE_PIECE_2))
      .willReturn(SaveEditionResult.Saved(ASTERIX_1_HELD))
    given(saveEdition(CONTRACTEER.id, UNKNOWN_EDITION, EDIT_ONE_PIECE_2)).willReturn(SaveEditionResult.NoSuchEdition)
  }

  private fun settingAReadingAnswers() {
    given(setReading(CONTRACTEER.id, ONE_PIECE_2, READING, FOUR_STARS)).willReturn(Kept(CONTRACTEERS_READING))
    given(setReading(CONTRACTEER.id, ONE_PIECE_2, null, null)).willReturn(Forgotten)
    given(setReading(CONTRACTEER.id, EDITION_NOT_IN_MY_CATALOGUE, READING, FOUR_STARS))
      .willReturn(SetReadingResult.NoSuchEdition)
  }

  private fun listingReadingsAnswers() {
    given(listReadings(ReaderId(eq(CONTRACTEER.id.value) ?: CONTRACTEER.id.value), any() ?: READING))
      .willReturn(listOf(ASTERIX_1_HELD))
  }

  private fun settingTagsAnswers() {
    val contracteer = ReaderId(eq(CONTRACTEER.id.value) ?: CONTRACTEER.id.value)
    given(setTags(contracteer, EditionId(any() ?: EDITION_NOT_IN_MY_CATALOGUE.value), any()))
      .willReturn(SetTagsResult.Kept(CONTRACTEERS_AND_EVES_TAGS))
    given(
      setTags(
        ReaderId(eq(CONTRACTEER.id.value) ?: CONTRACTEER.id.value),
        EditionId(eq(EDITION_NOT_IN_MY_CATALOGUE.value) ?: EDITION_NOT_IN_MY_CATALOGUE.value),
        any(),
      ),
    ).willReturn(SetTagsResult.NoSuchEdition)
  }

  private fun tagNamesAnswer() {
    given(listTagNames(ReaderId(eq(CONTRACTEER.id.value) ?: CONTRACTEER.id.value)))
      .willReturn(listOf(MANGA_TAG, TO_LEND_TAG))
  }

  private fun latestEditionsAnswer() {
    given(listLatestEditions(ReaderId(eq(CONTRACTEER.id.value) ?: CONTRACTEER.id.value)))
      .willReturn(listOf(ASTERIX_1_HELD))
  }

  private fun photoScansAnswer() {
    given(scanPhotosForReader(contracteerId(), photosReading("held")))
      .willReturn(
        PhotoScan(
          PhotoScanResult.Held(HeldPreview(EditionId.new(), ASTERIX_1, ASTERIX_1_COVER)),
          listOf(COPY_OF_ASTERIX_1),
          ReadersView(
            CONTRACTEERS_READING,
            listOf(EVES_READING),
            CONTRACTEERS_AND_EVES_TAGS,
            CONTRACTEERS_WISH,
            listOf(EVES_WISH),
          ),
        ),
      )
    given(scanPhotosForReader(contracteerId(), photosReading("scanned")))
      .willReturn(noCopy(Scanned(MURENA_14_SCANNED, MURENA_14_COVER_ON_OFFER)))
    given(scanPhotosForReader(contracteerId(), photosReading("no photo scan"))).willReturn(noCopy(NoPhotoScan))
    given(scanPhotosForReader(contracteerId(), photosReading("late"))).willReturn(noCopy(PhotoScanUnavailable))
    given(scanPhotosForReader(contracteerId(), photosReading("one", "two", "three", "four", "five")))
      .willReturn(noCopy(TooManyPhotos))
  }

  private fun wishingAHeldEditionAnswers() {
    given(wishEdition(CONTRACTEER.id, ONE_PIECE_2))
      .willReturn(Wished(CONTRACTEERS_WISH))
    given(wishEdition(CONTRACTEER.id, EDITION_NOT_HELD)).willReturn(WishEditionResult.NoSuchEdition)
  }

  private fun wishingANewEditionAnswers() {
    given(wishNewEdition(CONTRACTEER.id, NEW_ONE_PIECE_1))
      .willReturn(
        WishedEdition(
          EditionId.new(),
          ReadersView(
            CONTRACTEERS_READING,
            listOf(EVES_READING),
            CONTRACTEERS_AND_EVES_TAGS,
            CONTRACTEERS_WISH,
            listOf(EVES_WISH),
          ),
        ),
      )
  }

  private fun wishesAnswer() {
    given(listWishes(CONTRACTEER))
      .willReturn(
        Wishes(
          listOf(EVE),
          listOf(
            WishedBy(ASTERIX_1_HELD, listOf(ReaderWish(CONTRACTEER.id, "Contracteer", WISHED_AT), EVES_WISH)),
          ),
        ),
      )
  }

  private fun addingAHeldEditionAnswers() {
    given(addCopyOfHeldEdition(CONTRACTEER.id, CONTRACTEER_BOOKSHELF.id, ONE_PIECE_2))
      .willReturn(
        Added(
          CONTRACTEER_COPY,
          ONE_PIECE_2,
          ReadersView(
            CONTRACTEERS_READING,
            listOf(EVES_READING),
            CONTRACTEERS_AND_EVES_TAGS,
            CONTRACTEERS_WISH,
            listOf(EVES_WISH),
          ),
        ),
      )
    given(addCopyOfHeldEdition(CONTRACTEER.id, NOT_MINE, ONE_PIECE_2)).willReturn(AddCopyResult.NoSuchBookshelf)
    given(addCopyOfHeldEdition(CONTRACTEER.id, CONTRACTEER_BOOKSHELF.id, EDITION_NOT_HELD))
      .willReturn(AddCopyResult.NoSuchEdition)
  }

  private fun noCopy(answer: EditionLookupResult) =
    IsbnLookup(answer, emptyList(), ReadersView(null, emptyList(), emptyList(), null, emptyList()))

  private fun contracteerId(): ReaderId =
    ReaderId(eq(CONTRACTEER.id.value) ?: CONTRACTEER.id.value)

  private fun photosReading(vararg texts: String): List<ByteArray> =
    argThat<List<ByteArray>> { photos -> photos.map { String(it) } == texts.toList() } ?: emptyList()

  private fun noCopy(answer: PhotoScanResult) =
    PhotoScan(answer, emptyList(), ReadersView(null, emptyList(), emptyList(), null, emptyList()))

  @TestConfiguration
  class FixedReaderHeaders {
    @Bean
    fun fixedReaderFilter(): FilterRegistrationBean<Filter> {
      val registration = FilterRegistrationBean(
        Filter { request, response, chain ->
          chain.doFilter(FixedReaderRequest(request as HttpServletRequest), response)
        },
      )
      registration.order = Ordered.HIGHEST_PRECEDENCE
      return registration
    }

    private class FixedReaderRequest(request: HttpServletRequest) : HttpServletRequestWrapper(request) {
      override fun getHeader(name: String): String? =
        FIXED_READER[name.lowercase()] ?: super.getHeader(name)
    }

    private companion object {
      val FIXED_READER = mapOf(
        "remote-user" to "contracteer",
        "remote-name" to "Contracteer",
        "remote-email" to "contracteer@amory.fr",
        "remote-groups" to "family",
        "x-requested-with" to "XMLHttpRequest",
      )
    }
  }
}

private val CONTRACTEER = readerNamed(
  "contracteer",
  "Contracteer",
  defaultBookshelfId = bookshelfId("0b1e2d3c-4f5a-4b6c-8d7e-9f0a1b2c3d4e"),
)

private val CONTRACTEER_BOOKSHELF = bookshelfOwnedBy(CONTRACTEER)

private val ASTERIX_1 = EditionPreview(
  isbn = isbnOf("9782012101333"),
  kind = BD,
  title = "Astérix le Gaulois",
  subtitle = "une aventure d'Astérix",
  contributions = Contributions.of(listOf(Contribution("René Goscinny", WRITER))),
  series = SeriesEntry("Astérix", 1),
  collection = "Les aventures d'Astérix",
  publisher = "Hachette",
  publicationYear = 1961,
  language = Language("fr"),
  pageCount = 48,
  summary = "Un village d'irréductibles Gaulois résiste encore à l'envahisseur.",
)

private val ASTERIX_1_COVERS = CoverCandidates.of(
  listOf(CoverCandidate(OPEN_LIBRARY, "https://covers.example.org/asterix-1.jpg")),
)

private val ASTERIX_1_COVER = CoverName("9c56cc51b374c3ba189210d5b6d4bf57790d351c96c47c02190ecf1e430635ab")

private val COPY_OF_ASTERIX_1 = CopyOnBookshelf(
  CopyId.new(),
  ReaderBookshelf(BookshelfId(UUID.randomUUID()), "Grenier", OWNER),
)

private val NEW_ONE_PIECE_1 = NewEdition(
  isbn = isbnOf("9782723488525"),
  details = EditionDetails(
    kind = MANGA,
    title = "Romance dawn",
    subtitle = "à l'aube d'une grande aventure",
    contributions = Contributions.of(
      listOf(
        Contribution("Eiichirō Oda", WRITER),
        Contribution("Eiichirō Oda", ARTIST),
      ),
    ),
    series = SeriesEntry("One piece", 1),
    collection = "Shonen manga",
    publisher = "Glénat",
    publicationYear = 2013,
    language = Language("fr"),
    pageCount = 203,
    summary = null,
  ),
  coverSource = INVENTAIRE,
)

private val CONTRACTEER_COPY = CopyOnBookshelf(
  CopyId.new(),
  ReaderBookshelf(CONTRACTEER_BOOKSHELF.id, CONTRACTEER_BOOKSHELF.name.value, OWNER),
)

private val NOT_MINE = bookshelfId("9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b")

private val NOT_IN_MY_CATALOGUE = SeriesId(UUID.fromString("5b6c7d8e-9f0a-4b1c-8d2e-3f4a5b6c7d8e"))

private val EDITION_NOT_IN_MY_CATALOGUE = EditionId(UUID.fromString("3e4f5a6b-7c8d-4e9f-a0b1-c2d3e4f5a6b7"))

private val ASTERIX = Series(SeriesId.new(), "Astérix", BD)

private val ASTERIX_IN_MY_CATALOGUE = CatalogueSeries(ASTERIX.id, "Astérix", 1, ASTERIX_1_COVER, BD, false)

private val ASTERIX_1_HELD = HeldEdition(
  edition = Edition(
    id = EditionId.new(),
    isbn = ASTERIX_1.isbn,
    kind = ASTERIX_1.kind,
    title = ASTERIX_1.title,
    subtitle = ASTERIX_1.subtitle,
    contributions = ASTERIX_1.contributions,
    seriesVolume = SeriesVolume(ASTERIX.id, 1),
    collection = ASTERIX_1.collection,
    publisher = ASTERIX_1.publisher,
    publicationYear = ASTERIX_1.publicationYear,
    language = ASTERIX_1.language,
    pageCount = ASTERIX_1.pageCount,
    summary = ASTERIX_1.summary,
    coverName = ASTERIX_1_COVER,
  ),
  series = SeriesEntry("Astérix", 1),
  copies = listOf(COPY_OF_ASTERIX_1),
)

private val NO_COVER = "0".repeat(64)

private val FAMILIALE = bookshelfOf(
  BookshelfId.new(),
  BookshelfName("Bibliothèque familiale"),
  listOf(Membership(CONTRACTEER.id, OWNER)),
)

private val CONTRACTEER_AS_OWNER = BookshelfMember(CONTRACTEER.id, "Contracteer", OWNER)

private val EVE_AS_VIEWER = Membership(readerId("7f8091a2-b3c4-4d5e-8f6a-7b8c9d0e1f2a"), VIEWER)

private val UNKNOWN_AS_VIEWER = Membership(readerId("00000000-0000-4000-8000-000000000000"), VIEWER)

private val TOPHE_AS_OWNER = Membership(readerId("6e7f8091-a2b3-4c4d-9e5f-6a7b8c9d0e1f"), OWNER)

private val MY_COPY = CopyId(UUID.fromString("4d5e6f70-8192-4a3b-9c4d-5e6f708192a3"))

private val NOT_MY_COPY = CopyId(UUID.fromString("8b9c0d1e-2f3a-4b4c-9d5e-6f7a8b9c0d1e"))

private val ONE_PIECE_2 = EditionId(UUID.fromString("3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f"))

private val EDIT_ONE_PIECE_2 = EditionDetails(
  kind = MANGA,
  title = "Aux prises avec Baggy et ses hommes",
  subtitle = null,
  contributions = Contributions.of(
    listOf(
      Contribution("Eiichirō Oda", WRITER),
      Contribution("Eiichirō Oda", ARTIST),
    ),
  ),
  series = SeriesEntry("One Piece", 2),
  collection = "Shonen manga",
  publisher = "Glénat",
  publicationYear = 2013,
  language = Language("fr"),
  pageCount = 208,
  summary = "Luffy et Zoro affrontent le pirate Baggy le clown.",
)

private val UNKNOWN_EDITION = EditionId(UUID.fromString("2a3b4c5d-6e7f-4a8b-9c0d-1e2f3a4b5c6d"))

private val FOUR_STARS = Rating(4)

private val CONTRACTEERS_READING = Reading(
  ReadingId(UUID.fromString("5e6f7a8b-9c0d-4e1f-8a2b-3c4d5e6f7a8b")),
  CONTRACTEER.id,
  ONE_PIECE_2,
  READING,
  FOUR_STARS,
  Instant.parse("2026-11-29T09:30:00Z"),
  Instant.parse("2026-11-29T09:30:00Z"),
)

private val EVES_READING = ReaderReading(EVE_AS_VIEWER.readerId, "Eve", READING, FOUR_STARS)

private val MANGA_TAG = TagName("manga")

private val TO_LEND_TAG = TagName("à prêter")

private val CONTRACTEERS_AND_EVES_TAGS = listOf(Tag(MANGA_TAG, true), Tag(TO_LEND_TAG, false))

private val WISHED_AT = Instant.parse("2026-12-28T18:04:11Z")

private val CONTRACTEERS_WISH = Wish(WishId.new(), CONTRACTEER.id, ONE_PIECE_2, WISHED_AT)

private val EVES_WISH = ReaderWish(EVE_AS_VIEWER.readerId, "Eve", WISHED_AT)

private val EDITION_NOT_HELD = EditionId(UUID.fromString("5f6a7b8c-9d0e-4f1a-8b2c-3d4e5f6a7b8c"))

private val EVE = readerNamed("eve", "Eve", id = EVE_AS_VIEWER.readerId)

private fun bookshelfId(id: String) =
  BookshelfId(UUID.fromString(id))

private fun readerId(id: String) =
  ReaderId(UUID.fromString(id))
