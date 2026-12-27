package fr.amory.libris.bibliography.infrastructure.persistence

import fr.amory.libris.fixture.JdbcSliceTest
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.core.io.ClassPathResource
import org.springframework.jdbc.core.simple.JdbcClient
import java.util.UUID
import kotlin.text.Charsets.UTF_8

@JdbcSliceTest
@Suppress("ClassNaming")
class V024__edition_language_two_lettersTest @Autowired constructor(private val jdbcClient: JdbcClient) {
  @Test
  fun `a stored language of three letters is emptied`() {
    // Given
    val edition = editionStored(language = "fre")

    // When
    migration()

    // Then
    languageOf(edition) shouldBe null
  }

  @Test
  fun `a stored language of two lower-case letters is kept`() {
    // Given
    val edition = editionStored(language = "fr")

    // When
    migration()

    // Then
    languageOf(edition) shouldBe "fr"
  }

  @Test
  fun `a stored language in capitals is emptied`() {
    // Given
    val edition = editionStored(language = "FR")

    // When
    migration()

    // Then
    languageOf(edition) shouldBe null
  }

  private fun editionStored(language: String): UUID =
    UUID.randomUUID().also { id ->
      jdbcClient
        .sql(
          "INSERT INTO edition (id, kind, title, language, search_text) " +
            "VALUES (:id, 'BOOK', 'Stocké', :language, 'Stocké')"
        )
        .param("id", id)
        .param("language", language)
        .update()
    }

  private fun migration() {
    val statement = ClassPathResource("db/migration/V024__edition_language_two_letters.sql")
      .getContentAsString(UTF_8)
    jdbcClient.sql(statement).update()
  }

  private fun languageOf(edition: UUID): String? =
    jdbcClient
      .sql("SELECT language FROM edition WHERE id = :id")
      .param("id", edition)
      .query { rs, _ -> rs.getString("language") }
      .list()
      .single()
}
