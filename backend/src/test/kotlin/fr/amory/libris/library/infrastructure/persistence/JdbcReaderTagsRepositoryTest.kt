package fr.amory.libris.library.infrastructure.persistence

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.infrastructure.persistence.JdbcEditionRepository
import fr.amory.libris.fixture.JdbcSliceTest
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.library.domain.tag.ReaderTags
import fr.amory.libris.library.domain.tag.ReaderTagsId
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.tag.TagNames
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import java.time.Instant

@JdbcSliceTest
class JdbcReaderTagsRepositoryTest @Autowired constructor(
  private val readerTagsRepository: JdbcReaderTagsRepository,
  private val readers: JdbcReaderRepository,
  private val editions: JdbcEditionRepository) {
  @Test
  fun `tags inserted are found by their reader and their edition`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val readerTags = readerTagsOf(lea, edition, listOf(MANGA_TAG, TO_LEND_TAG))

    // When
    val inserted = readerTagsRepository.insert(readerTags)

    // Then
    inserted shouldBe readerTags
    readerTagsRepository.findByReaderAndEdition(lea.id, edition.id) shouldBe readerTags
  }

  @Test
  fun `tags updated with other names are found with those names`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val readerTags = readerTagsOf(lea, edition, listOf(MANGA_TAG, TO_LEND_TAG))
    readerTagsRepository.insert(readerTags)
    val changed = readerTags.copy(names = TagNames.of(listOf(FAVOURITE_TAG)).shouldNotBeNull())

    // When
    val updated = readerTagsRepository.update(changed)

    // Then
    updated shouldBe changed
    readerTagsRepository.findByReaderAndEdition(lea.id, edition.id) shouldBe changed
  }

  @Test
  fun `tags deleted are found no more`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val readerTags = readerTagsOf(lea, edition, listOf(MANGA_TAG, TO_LEND_TAG))
    readerTagsRepository.insert(readerTags)

    // When
    readerTagsRepository.delete(readerTags.id)

    // Then
    readerTagsRepository.findByReaderAndEdition(lea.id, edition.id) shouldBe null
  }

  private fun readerOf(username: String, displayName: String): Reader =
    readerNamed(username, displayName).also { readers.insert(it) }

  private fun romanceDawn(): Edition =
    Edition(
      id = EditionId.new(),
      isbn = null,
      kind = MANGA,
      title = "Romance dawn",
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
    ).also { editions.insert(it) }

  private fun readerTagsOf(reader: Reader, edition: Edition, names: List<TagName>): ReaderTags =
    ReaderTags(ReaderTagsId.new(), reader.id, edition.id, TagNames.of(names).shouldNotBeNull(), CREATED_AT)
}

private val MANGA_TAG = TagName("manga")

private val TO_LEND_TAG = TagName("à prêter")

private val FAVOURITE_TAG = TagName("coup de cœur")

private val CREATED_AT = Instant.parse("2026-12-09T09:30:00.123456Z")
