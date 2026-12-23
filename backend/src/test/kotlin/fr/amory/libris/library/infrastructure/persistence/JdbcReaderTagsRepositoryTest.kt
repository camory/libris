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
  fun `a name put under another spelling than the stored one is found under the stored one`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    readerTagsRepository.insert(readerTagsOf(sam, romanceDawn(), listOf(SHONEN_TAG)))

    // When
    readerTagsRepository.insert(readerTagsOf(lea, edition, listOf(TagName("Shonen"))))

    // Then
    val found = readerTagsRepository.findByReaderAndEdition(lea.id, edition.id).shouldNotBeNull()
    found.names.toList() shouldBe listOf(SHONEN_TAG)
  }

  @Test
  fun `tags inserted under another spelling than the stored one are answered under the stored one`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    readerTagsRepository.insert(readerTagsOf(sam, romanceDawn(), listOf(SHONEN_TAG)))
    val leasTags = readerTagsOf(lea, romanceDawn(), listOf(TagName("Shonen")))

    // When
    val inserted = readerTagsRepository.insert(leasTags)

    // Then
    inserted shouldBe leasTags.copy(names = TagNames.of(listOf(SHONEN_TAG)).shouldNotBeNull())
  }

  @Test
  fun `tags updated under another spelling than the stored one are answered under the stored one`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    readerTagsRepository.insert(readerTagsOf(sam, romanceDawn(), listOf(SHONEN_TAG)))
    val leasTags = readerTagsOf(lea, romanceDawn(), listOf(MANGA_TAG))
    readerTagsRepository.insert(leasTags)
    val respelled = leasTags.copy(names = TagNames.of(listOf(TagName("Shonen"))).shouldNotBeNull())

    // When
    val updated = readerTagsRepository.update(respelled)

    // Then
    updated shouldBe leasTags.copy(names = TagNames.of(listOf(SHONEN_TAG)).shouldNotBeNull())
  }

  @Test
  fun `two names of one list Libris matches but the list does not are one tag`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val leasTags = readerTagsOf(lea, romanceDawn(), listOf(TagName("Øre"), TagName("Ore")))

    // When
    val inserted = readerTagsRepository.insert(leasTags)

    // Then
    inserted.names.toList() shouldBe listOf(TagName("Øre"))
  }

  @Test
  fun `a name an update leaves on no tag is forgotten`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val leasTags = readerTagsOf(lea, romanceDawn(), listOf(MANGA_TAG))
    readerTagsRepository.insert(leasTags)

    // When
    readerTagsRepository.update(leasTags.copy(names = TagNames.of(listOf(FAVOURITE_TAG)).shouldNotBeNull()))

    // Then
    rowsOf("tag_name") shouldBe 1
  }

  @Test
  fun `the names a delete leaves on no tag are forgotten`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val leasTags = readerTagsOf(lea, romanceDawn(), listOf(MANGA_TAG, TO_LEND_TAG))
    readerTagsRepository.insert(leasTags)

    // When
    readerTagsRepository.delete(leasTags.id)

    // Then
    rowsOf("tag_name") shouldBe 0
  }

  @Test
  fun `a name another reader still carries stays after a delete`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    val leasTags = readerTagsOf(lea, edition, listOf(MANGA_TAG))
    val samsTags = readerTagsOf(sam, edition, listOf(MANGA_TAG))
    readerTagsRepository.insert(leasTags)
    readerTagsRepository.insert(samsTags)

    // When
    readerTagsRepository.delete(leasTags.id)

    // Then
    readerTagsRepository.findByReaderAndEdition(sam.id, edition.id) shouldBe samsTags
    rowsOf("tag_name") shouldBe 1
  }

  @Test
  fun `a name kept under another spelling keeps the stored one`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val leasTags = readerTagsOf(lea, edition, listOf(SHONEN_TAG))
    readerTagsRepository.insert(leasTags)

    // When
    readerTagsRepository.update(leasTags.copy(names = TagNames.of(listOf(TagName("Shonen"))).shouldNotBeNull()))

    // Then
    readerTagsRepository.findByReaderAndEdition(lea.id, edition.id) shouldBe leasTags
  }

  @Test
  fun `a delete of tags no longer stored changes nothing`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val leasTags = readerTagsOf(lea, romanceDawn(), listOf(MANGA_TAG))
    readerTagsRepository.insert(leasTags)
    readerTagsRepository.delete(leasTags.id)

    // When
    readerTagsRepository.delete(leasTags.id)

    // Then
    rowsOf("tag_name") shouldBe 0
  }

  @Test
  fun `an insert writes the edition's tag text with its names`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()

    // When
    readerTagsRepository.insert(readerTagsOf(lea, edition, listOf(MANGA_TAG)))

    // Then
    tagTextOf(edition) shouldBe "manga"
  }

  @Test
  fun `an insert keeps the names other readers put on the edition`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    readerTagsRepository.insert(readerTagsOf(lea, edition, listOf(MANGA_TAG)))

    // When
    readerTagsRepository.insert(readerTagsOf(sam, edition, listOf(SHONEN_TAG)))

    // Then
    tagTextOf(edition).shouldNotBeNull().split(" ") shouldContainExactlyInAnyOrder listOf("manga", "shōnen")
  }

  @Test
  fun `a name two readers put is in the tag text once`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    readerTagsRepository.insert(readerTagsOf(lea, edition, listOf(MANGA_TAG)))

    // When
    readerTagsRepository.insert(readerTagsOf(sam, edition, listOf(MANGA_TAG)))

    // Then
    tagTextOf(edition) shouldBe "manga"
  }

  @Test
  fun `an update rewrites the tag text with the names now stored`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val leasTags = readerTagsOf(lea, edition, listOf(MANGA_TAG))
    readerTagsRepository.insert(leasTags)

    // When
    readerTagsRepository.update(leasTags.copy(names = TagNames.of(listOf(SHONEN_TAG)).shouldNotBeNull()))

    // Then
    tagTextOf(edition) shouldBe "shōnen"
  }

  @Test
  fun `a delete of the edition's last tags leaves no tag text`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val leasTags = readerTagsOf(lea, edition, listOf(MANGA_TAG))
    readerTagsRepository.insert(leasTags)

    // When
    readerTagsRepository.delete(leasTags.id)

    // Then
    tagTextOf(edition) shouldBe null
  }

  @Test
  fun `a delete keeps the names other readers still put`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    val leasTags = readerTagsOf(lea, edition, listOf(MANGA_TAG))
    readerTagsRepository.insert(leasTags)
    readerTagsRepository.insert(readerTagsOf(sam, edition, listOf(SHONEN_TAG)))

    // When
    readerTagsRepository.delete(leasTags.id)

    // Then
    tagTextOf(edition) shouldBe "shōnen"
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

  private fun tagTextOf(edition: Edition): String? =
    jdbcClient
      .sql("SELECT edition.tag_text FROM edition WHERE edition.id = :id")
      .param("id", edition.id.value)
      .query(String::class.java)
      .optional()
      .orElse(null)
}

private val MANGA_TAG = TagName("manga")

private val TO_LEND_TAG = TagName("à prêter")

private val FAVOURITE_TAG = TagName("coup de cœur")

private val SHONEN_TAG = TagName("shōnen")

private val CREATED_AT = Instant.parse("2026-12-09T09:30:00.123456Z")
