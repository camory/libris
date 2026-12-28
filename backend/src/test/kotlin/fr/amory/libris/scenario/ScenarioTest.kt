package fr.amory.libris.scenario

import com.github.tomakehurst.wiremock.WireMockServer
import com.github.tomakehurst.wiremock.core.WireMockConfiguration.options
import fr.amory.libris.bibliography.fixture.BnfStubs
import fr.amory.libris.bibliography.fixture.InventaireStubs
import fr.amory.libris.bibliography.fixture.LeslibrairesStubs
import fr.amory.libris.bibliography.fixture.OpenLibraryStubs
import fr.amory.libris.bibliography.fixture.PhotoScanStubs
import fr.amory.libris.bibliography.infrastructure.lookup.PagePace
import fr.amory.libris.fixture.CleanSchema
import fr.amory.libris.fixture.FreshSchema
import fr.amory.libris.fixture.MutableClock
import fr.amory.libris.scenario.dsl.Libris
import fr.amory.libris.scenario.dsl.Sources
import org.junit.jupiter.api.extension.BeforeEachCallback
import org.junit.jupiter.api.extension.ExtendWith
import org.junit.jupiter.api.extension.ExtensionContext
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureRestTestClient
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.boot.test.http.server.LocalTestWebServer
import org.springframework.context.ApplicationContext
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Import
import org.springframework.context.annotation.Primary
import org.springframework.http.client.SimpleClientHttpRequestFactory
import org.springframework.test.context.DynamicPropertyRegistrar
import org.springframework.test.context.junit.jupiter.SpringExtension.getApplicationContext
import org.springframework.test.web.servlet.client.RestTestClient
import java.nio.file.Files
import java.nio.file.Path

@Target(AnnotationTarget.CLASS)
@Retention(AnnotationRetention.RUNTIME)
@SpringBootTest(
  webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
  properties = ["spring.flyway.clean-disabled=false"],
)
@AutoConfigureRestTestClient
@Import(StubbedSources::class, CleanSchema::class)
@ExtendWith(FreshSchema::class, FreshSources::class)
annotation class ScenarioTest

class FreshSources : BeforeEachCallback {
  override fun beforeEach(context: ExtensionContext) {
    getApplicationContext(context).getBeansOfType(WireMockServer::class.java).values.forEach { it.resetAll() }
  }
}

@TestConfiguration(proxyBeanMethods = false)
class StubbedSources {
  @Bean(initMethod = "start", destroyMethod = "stop")
  fun bnf(): WireMockServer =
    WireMockServer(options().dynamicPort())

  @Bean(initMethod = "start", destroyMethod = "stop")
  fun openLibrary(): WireMockServer =
    WireMockServer(options().dynamicPort())

  @Bean(initMethod = "start", destroyMethod = "stop")
  fun inventaire(): WireMockServer =
    WireMockServer(options().dynamicPort())

  @Bean(initMethod = "start", destroyMethod = "stop")
  fun leslibraires(): WireMockServer =
    WireMockServer(options().dynamicPort())

  @Bean(initMethod = "start", destroyMethod = "stop")
  fun photoScanService(): WireMockServer =
    WireMockServer(options().dynamicPort())

  @Bean
  fun bnfStubs(bnf: WireMockServer): BnfStubs =
    BnfStubs(bnf)

  @Bean
  fun openLibraryStubs(openLibrary: WireMockServer): OpenLibraryStubs =
    OpenLibraryStubs(openLibrary)

  @Bean
  fun inventaireStubs(inventaire: WireMockServer): InventaireStubs =
    InventaireStubs(inventaire)

  @Bean
  fun leslibrairesStubs(leslibraires: WireMockServer): LeslibrairesStubs =
    LeslibrairesStubs(leslibraires)

  @Bean
  fun photoScanStubs(photoScanService: WireMockServer): PhotoScanStubs =
    PhotoScanStubs(photoScanService)

  @Bean
  fun sources(bnf: WireMockServer, openLibrary: WireMockServer, inventaire: WireMockServer): Sources =
    Sources(listOf(bnf, openLibrary, inventaire), recordServers = listOf(bnf, openLibrary))

  @Bean
  fun coversDir(): Path =
    Files.createTempDirectory("libris-covers")

  @Bean
  @Primary
  fun clock(): MutableClock =
    MutableClock()

  @Bean
  @Primary
  fun paceWithoutWaiting(clock: MutableClock): PagePace =
    PagePace(clock) {}

  @Bean
  @Suppress("LongParameterList")
  fun sourceVariables(
    bnf: WireMockServer,
    openLibrary: WireMockServer,
    inventaire: WireMockServer,
    leslibraires: WireMockServer,
    photoScanService: WireMockServer,
    coversDir: Path) =
    DynamicPropertyRegistrar { registry ->
      registry.add("LIBRIS_BNF_URL") { bnf.baseUrl() + "/api/SRU" }
      registry.add("LIBRIS_BNF_COVERS_URL") { bnf.baseUrl() + "/couverture" }
      registry.add("LIBRIS_OPEN_LIBRARY_URL") { openLibrary.baseUrl() }
      registry.add("LIBRIS_OPEN_LIBRARY_COVERS_URL") { openLibrary.baseUrl() + "/b/isbn" }
      registry.add("LIBRIS_INVENTAIRE_URL") { inventaire.baseUrl() }
      registry.add("LIBRIS_LESLIBRAIRES_URL") { leslibraires.baseUrl() }
      registry.add("LIBRIS_PHOTO_SCAN_URL") { photoScanService.baseUrl() }
      registry.add("LIBRIS_PHOTO_SCAN_TIMEOUT") { "1s" }
      registry.add("LIBRIS_COVERS_DIR") { coversDir.toString() }
      registry.add("LIBRIS_SOURCE_TIMEOUT") { "1s" }
    }

  @Bean
  fun restTestClient(context: ApplicationContext): RestTestClient =
    RestTestClient.bindToServer(SimpleClientHttpRequestFactory())
      .uriBuilderFactory(LocalTestWebServer.obtain(context).uriBuilderFactory())
      .defaultHeader("X-Requested-With", "XMLHttpRequest")
      .build()

  @Bean
  fun libris(restTestClient: RestTestClient): Libris =
    Libris(restTestClient)
}
