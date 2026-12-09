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
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.jdbc.core.simple.JdbcClient
import java.time.Instant

@JdbcSliceTest
class JdbcReaderTagsRepositoryTest @Autowired constructor(
  private val readerTagsRepository: JdbcReaderTagsRepository,
  private val readers: JdbcReaderRepository,
  private val editions: JdbcEditionRepository,
  private val jdbcClient: JdbcClient) {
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
  fun `another reader finds no tags on an edition Léa tagged`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    readerTagsRepository.insert(readerTagsOf(lea, edition, listOf(MANGA_TAG)))

    // When
    val found = readerTagsRepository.findByReaderAndEdition(sam.id, edition.id)

    // Then
    found shouldBe null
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

  @Test
  fun `a name two readers put on an edition is one row`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    readerTagsRepository.insert(readerTagsOf(lea, edition, listOf(MANGA_TAG)))

    // When
    readerTagsRepository.insert(readerTagsOf(sam, edition, listOf(MANGA_TAG)))

    // Then
    rowsOf("tag_name") shouldBe 1
  }

  @Test
  fun `every reader's tags on an edition are found by its id`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    val leasTags = readerTagsOf(lea, edition, listOf(MANGA_TAG, TO_LEND_TAG))
    val samsTags = readerTagsOf(sam, edition, listOf(MANGA_TAG))
    readerTagsRepository.insert(leasTags)
    readerTagsRepository.insert(samsTags)

    // When
    val found = readerTagsRepository.findByEditionId(edition.id)

    // Then
    found shouldContainExactlyInAnyOrder listOf(leasTags, samsTags)
  }

  @Test
  fun `tags on another edition are not found by an edition's id`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val another = romanceDawn()
    readerTagsRepository.insert(readerTagsOf(lea, another, listOf(MANGA_TAG)))

    // When
    val found = readerTagsRepository.findByEditionId(edition.id)

    // Then
    found shouldBe emptyList()
  }

  @Test
  fun `a reader's tags on every edition are found by the reader's id`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val onRomanceDawn = readerTagsOf(lea, romanceDawn(), listOf(MANGA_TAG, TO_LEND_TAG))
    val onAnother = readerTagsOf(lea, romanceDawn(), listOf(FAVOURITE_TAG))
    readerTagsRepository.insert(onRomanceDawn)
    readerTagsRepository.insert(onAnother)

    // When
    val found = readerTagsRepository.findByReaderId(lea.id)

    // Then
    found shouldContainExactlyInAnyOrder listOf(onRomanceDawn, onAnother)
  }

  @Test
  fun `another reader's tags are not found by a reader's id`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    val leasTags = readerTagsOf(lea, edition, listOf(MANGA_TAG))
    readerTagsRepository.insert(leasTags)
    readerTagsRepository.insert(readerTagsOf(sam, edition, listOf(TO_LEND_TAG)))

    // When
    val found = readerTagsRepository.findByReaderId(lea.id)

    // Then
    found shouldBe listOf(leasTags)
  }

  @Test
  fun `every reader's tags on a list of editions are found by their ids`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    val another = romanceDawn()
    val leasTags = readerTagsOf(lea, edition, listOf(MANGA_TAG, TO_LEND_TAG))
    val samsTags = readerTagsOf(sam, another, listOf(FAVOURITE_TAG))
    readerTagsRepository.insert(leasTags)
    readerTagsRepository.insert(samsTags)

    // When
    val found = readerTagsRepository.findByEditionIds(listOf(edition.id, another.id))

    // Then
    found shouldContainExactlyInAnyOrder listOf(leasTags, samsTags)
  }

  @Test
  fun `tags on a third edition are not found by the ids of two others`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val another = romanceDawn()
    val leasTags = readerTagsOf(lea, edition, listOf(MANGA_TAG))
    readerTagsRepository.insert(leasTags)
    readerTagsRepository.insert(readerTagsOf(lea, romanceDawn(), listOf(TO_LEND_TAG)))

    // When
    val found = readerTagsRepository.findByEditionIds(listOf(edition.id, another.id))

    // Then
    found shouldBe listOf(leasTags)
  }

  @Test
  fun `no id finds no tags`() {
    // Given
    val lea = readerOf("lea", "Léa")
    readerTagsRepository.insert(readerTagsOf(lea, romanceDawn(), listOf(MANGA_TAG)))

    // When
    val found = readerTagsRepository.findByEditionIds(emptyList())

    // Then
    found shouldBe emptyList()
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

  private fun rowsOf(table: String): Int =
    jdbcClient.sql("SELECT COUNT(*) FROM $table").query(Int::class.java).single()
}

private val MANGA_TAG = TagName("manga")

private val TO_LEND_TAG = TagName("à prêter")

private val FAVOURITE_TAG = TagName("coup de cœur")

private val CREATED_AT = Instant.parse("2026-12-09T09:30:00.123456Z")
