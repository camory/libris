package fr.amory.libris.bibliography.infrastructure.persistence

import fr.amory.libris.fixture.JdbcSliceTest
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.core.io.ClassPathResource
import org.springframework.jdbc.core.simple.JdbcClient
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
      .query { rs, _ -> SeriesRow(rs.getObject("id", UUID::class.java), rs.getString("name"), rs.getString("kind")) }
      .list()
}

private data class SeriesRow(val id: UUID, val name: String, val kind: String)
