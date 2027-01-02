package fr.amory.libris.fixture

import fr.amory.libris.bibliography.application.cover.FindCover
import fr.amory.libris.bibliography.application.edition.ListAuthorNames
import fr.amory.libris.bibliography.application.photoscan.CheckPhotoScanEnabled
import fr.amory.libris.bibliography.application.series.ListSeriesNameKinds
import fr.amory.libris.bibliography.application.series.ListSeriesNames
import fr.amory.libris.library.application.AddCopyOfHeldEdition
import fr.amory.libris.library.application.AddCopyToBookshelf
import fr.amory.libris.library.application.AddMemberToBookshelf
import fr.amory.libris.library.application.ChooseDefaultBookshelf
import fr.amory.libris.library.application.CreateBookshelf
import fr.amory.libris.library.application.FindBookshelf
import fr.amory.libris.library.application.FindDefaultBookshelf
import fr.amory.libris.library.application.ListReaderBookshelves
import fr.amory.libris.library.application.ListReaders
import fr.amory.libris.library.application.RemoveCopy
import fr.amory.libris.library.application.WelcomeReader
import fr.amory.libris.library.application.catalogue.BrowseCatalogue
import fr.amory.libris.library.application.catalogue.FindCatalogueEdition
import fr.amory.libris.library.application.catalogue.FindCatalogueSeries
import fr.amory.libris.library.application.catalogue.ListCatalogueSeries
import fr.amory.libris.library.application.catalogue.ListLatestEditions
import fr.amory.libris.library.application.catalogue.SaveEdition
import fr.amory.libris.library.application.lookup.LookupIsbnForReader
import fr.amory.libris.library.application.photoscan.ScanPhotosForReader
import fr.amory.libris.library.application.reading.ListReadings
import fr.amory.libris.library.application.reading.SetReading
import fr.amory.libris.library.application.tag.ListTagNames
import fr.amory.libris.library.application.tag.SetTags
import fr.amory.libris.library.application.wish.ListWishes
import fr.amory.libris.library.application.wish.TakeBackWish
import fr.amory.libris.library.application.wish.WishEdition
import fr.amory.libris.library.application.wish.WishNewEdition
import org.springframework.boot.SpringBootConfiguration
import org.springframework.boot.autoconfigure.EnableAutoConfiguration
import org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureRestTestClient
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.context.TestComponent
import org.springframework.boot.test.http.server.LocalTestWebServer
import org.springframework.context.ApplicationContext
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.ComponentScan
import org.springframework.http.client.SimpleClientHttpRequestFactory
import org.springframework.test.context.bean.override.mockito.MockitoBean
import org.springframework.test.web.servlet.client.RestTestClient

@Target(AnnotationTarget.CLASS)
@Retention(AnnotationRetention.RUNTIME)
@SpringBootTest(
  classes = [WebSliceConfiguration::class],
  webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
)
@AutoConfigureRestTestClient
@MockitoBean(
  types = [
    WelcomeReader::class,
    LookupIsbnForReader::class,
    FindDefaultBookshelf::class,
    AddCopyToBookshelf::class,
    BrowseCatalogue::class,
    FindCover::class,
    ListReaderBookshelves::class,
    CreateBookshelf::class,
    FindBookshelf::class,
    ListReaders::class,
    AddMemberToBookshelf::class,
    ChooseDefaultBookshelf::class,
    ListCatalogueSeries::class,
    FindCatalogueSeries::class,
    FindCatalogueEdition::class,
    ListSeriesNames::class,
    ListSeriesNameKinds::class,
    ListAuthorNames::class,
    RemoveCopy::class,
    SaveEdition::class,
    SetReading::class,
    ListReadings::class,
    SetTags::class,
    ListTagNames::class,
    ListLatestEditions::class,
    ScanPhotosForReader::class,
    CheckPhotoScanEnabled::class,
    WishEdition::class,
    WishNewEdition::class,
    ListWishes::class,
    TakeBackWish::class,
    AddCopyOfHeldEdition::class,
  ],
)
annotation class WebSliceTest

@SpringBootConfiguration
@TestComponent
@EnableAutoConfiguration(exclude = [DataSourceAutoConfiguration::class])
@ComponentScan("fr.amory.libris.web")
class WebSliceConfiguration {
  @Bean
  fun restTestClient(context: ApplicationContext): RestTestClient =
    RestTestClient.bindToServer(SimpleClientHttpRequestFactory())
      .uriBuilderFactory(LocalTestWebServer.obtain(context).uriBuilderFactory())
      .build()
}
