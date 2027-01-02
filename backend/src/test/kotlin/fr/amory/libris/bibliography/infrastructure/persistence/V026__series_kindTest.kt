package fr.amory.libris.bibliography.infrastructure.persistence

import fr.amory.libris.fixture.JdbcSliceTest
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.core.io.ClassPathResource
import org.springframework.jdbc.core.simple.JdbcClient
import java.sql.ResultSet
import java.util.UUID
import kotlin.text.Charsets.UTF_8

@JdbcSliceTest
@Suppress("ClassNaming")
class V026__series_kindTest @Autowired constructor(private val jdbcClient: JdbcClient) {
  @BeforeEach
  fun takeTheSchemaBack() {
    jdbcClient.sql("ALTER TABLE series DROP COLUMN kind").update()
    jdbcClient
      .sql("CREATE UNIQUE INDEX series_name_unique ON series ((BTRIM(name)) COLLATE ignoring_case_and_accents)")
      .update()
  }

  @Test
  fun `a series no edition carries becomes a livre, its id and its name kept`() {
    // Given
    val tintin = seriesStored("Tintin")

    // When
    migration()

    // Then
    allSeries() shouldBe listOf(SeriesRow(tintin, "Tintin", "BOOK"))
  }

  @Test
  fun `a series of mixed kinds becomes one series per kind, the kind with the most editions keeping the id`() {
    // Given
    val onePiece = seriesStored("One piece")
    val livre = editionStored(onePiece, "BOOK")
    val bd = editionStored(onePiece, "BD")
    val mangas = listOf(editionStored(onePiece, "MANGA"), editionStored(onePiece, "MANGA"))
    val asterix = seriesStored("Astérix")
    val album = editionStored(asterix, "BD")

    // When
    migration()

    // Then
    val seriesOfLivre = seriesOf(livre)
    val seriesOfBd = seriesOf(bd)
    mangas.map { seriesOf(it) }.distinct() shouldBe listOf(SeriesRow(onePiece, "One piece", "MANGA"))
    seriesOfLivre shouldBe SeriesRow(seriesOfLivre.id, "One piece", "BOOK")
    seriesOfBd shouldBe SeriesRow(seriesOfBd.id, "One piece", "BD")
    seriesOf(album) shouldBe SeriesRow(asterix, "Astérix", "BD")
    allSeries().map { it.id } shouldContainExactlyInAnyOrder
      listOf(onePiece, seriesOfLivre.id, seriesOfBd.id, asterix)
  }

  private fun seriesStored(name: String): UUID =
    UUID.randomUUID().also { id ->
      jdbcClient
        .sql("INSERT INTO series (id, name) VALUES (:id, :name)")
        .param("id", id)
        .param("name", name)
        .update()
    }

  private fun migration() {
    val statements = ClassPathResource("db/migration/V026__series_kind.sql")
      .getContentAsString(UTF_8)
    jdbcClient.sql(statements).update()
  }

  private fun allSeries(): List<SeriesRow> =
    jdbcClient
      .sql("SELECT series.id, series.name, series.kind FROM series")
      .query { rs, _ -> seriesRowOf(rs) }
      .list()

  private fun seriesRowOf(rs: ResultSet): SeriesRow =
    SeriesRow(rs.getObject("id", UUID::class.java), rs.getString("name"), rs.getString("kind"))

  private fun editionStored(series: UUID, kind: String): UUID =
    UUID.randomUUID().also { id ->
      jdbcClient
        .sql(
          "INSERT INTO edition (id, kind, title, series_id, search_text) " +
            "VALUES (:id, :kind, 'Stocké', :series, 'Stocké')"
        )
        .param("id", id)
        .param("kind", kind)
        .param("series", series)
        .update()
    }

  private fun seriesOf(edition: UUID): SeriesRow =
    jdbcClient
      .sql(
        "SELECT series.id, series.name, series.kind FROM series " +
          "JOIN edition ON edition.series_id = series.id WHERE edition.id = :id"
      )
      .param("id", edition)
      .query { rs, _ -> seriesRowOf(rs) }
      .single()
}

private data class SeriesRow(val id: UUID, val name: String, val kind: String)
