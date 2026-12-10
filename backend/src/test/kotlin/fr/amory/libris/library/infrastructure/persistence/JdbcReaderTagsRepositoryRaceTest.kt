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
import fr.amory.libris.library.fixture.bookshelfOwnedBy
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.assertions.throwables.shouldNotThrowAny
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.transaction.TransactionStatus
import org.springframework.transaction.annotation.Propagation.NOT_SUPPORTED
import org.springframework.transaction.annotation.Transactional
import org.springframework.transaction.support.TransactionOperations
import java.time.Instant
import java.util.UUID
import java.util.concurrent.CompletableFuture
import java.util.concurrent.CompletableFuture.supplyAsync
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor
import java.util.concurrent.TimeUnit.SECONDS

@JdbcSliceTest
@Transactional(propagation = NOT_SUPPORTED)
class JdbcReaderTagsRepositoryRaceTest @Autowired constructor(
  private val readerTagsRepository: JdbcReaderTagsRepository,
  private val readers: JdbcReaderRepository,
  private val bookshelves: JdbcBookshelfRepository,
  private val editions: JdbcEditionRepository,
  private val jdbcClient: JdbcClient,
  private val transactions: TransactionOperations) {
  private val threads = newVirtualThreadPerTaskExecutor()

  @AfterEach
  fun closeTheThreads() {
    threads.close()
  }

  @Test
  fun `a reader removing a name's last use while another puts it keeps the name among the names`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val leasTags = stored(readerTagsOf(lea, romanceDawn(), listOf(MANGA_TAG)))
    val samsTags = readerTagsOf(sam, romanceDawn(), listOf(MANGA_TAG))
    val samsInsert = underWay { readerTagsRepository.insert(samsTags) }

    // When
    val leasDelete = started { readerTagsRepository.delete(leasTags.id) }
    untilBlocked(1)
    samsInsert.commit()

    // Then
    shouldNotThrowAny { leasDelete.get(WAIT_AT_MOST, SECONDS) }
    readerTagsRepository.findByReaderAndEdition(sam.id, samsTags.editionId) shouldBe samsTags
  }

  @Test
  fun `two readers putting the same names in another order at once both put them`() {
    // Given
    stored(readerTagsOf(readerOf("max", "Max"), romanceDawn(), listOf(MANGA_TAG, PIRATES_TAG)))
    val leasTags = readerTagsOf(readerOf("lea", "Léa"), romanceDawn(), listOf(MANGA_TAG, PIRATES_TAG))
    val samsTags = readerTagsOf(readerOf("sam", "Sam"), romanceDawn(), listOf(PIRATES_TAG, MANGA_TAG))
    val holder = underWay(::holdingManga)

    // When
    val leasInsert = started { readerTagsRepository.insert(leasTags) }
    untilBlocked(1)
    val samsInsert = started { readerTagsRepository.insert(samsTags) }
    untilBlocked(2)
    holder.commit()

    // Then
    shouldNotThrowAny { leasInsert.get(WAIT_AT_MOST, SECONDS) }
    shouldNotThrowAny { samsInsert.get(WAIT_AT_MOST, SECONDS) }
  }

  @Test
  fun `two readers changing their tags to the same names in another order at once both change them`() {
    // Given
    stored(readerTagsOf(readerOf("max", "Max"), romanceDawn(), listOf(MANGA_TAG, PIRATES_TAG)))
    val leasTags = stored(readerTagsOf(readerOf("lea", "Léa"), romanceDawn(), listOf(TO_LEND_TAG)))
    val samsTags = stored(readerTagsOf(readerOf("sam", "Sam"), romanceDawn(), listOf(FAVOURITE_TAG)))
    val holder = underWay(::holdingManga)

    // When
    val leasUpdate = started { readerTagsRepository.update(leasTags.named(listOf(MANGA_TAG, PIRATES_TAG))) }
    untilBlocked(1)
    val samsUpdate = started { readerTagsRepository.update(samsTags.named(listOf(PIRATES_TAG, MANGA_TAG))) }
    untilBlocked(2)
    holder.commit()

    // Then
    shouldNotThrowAny { leasUpdate.get(WAIT_AT_MOST, SECONDS) }
    shouldNotThrowAny { samsUpdate.get(WAIT_AT_MOST, SECONDS) }
  }

  @Test
  fun `an edition's tags are read while a reader puts tags`() {
    // Given
    val samsTags = readerTagsOf(readerOf("sam", "Sam"), romanceDawn(), listOf(MANGA_TAG))
    val samsInsert = underWay { readerTagsRepository.insert(samsTags) }

    // When
    val read = supplyAsync({ readerTagsRepository.findByEditionId(samsTags.editionId) }, threads)
    val found = read.get(READ_AT_MOST, SECONDS)
    samsInsert.commit()

    // Then
    found shouldBe emptyList()
  }

  private fun readerOf(username: String, displayName: String): Reader =
    readerNamed(username, displayName).also { reader ->
      transactions.executeWithoutResult {
        readers.insert(reader)
        bookshelves.insert(bookshelfOwnedBy(reader))
      }
    }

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
    ).also { edition -> transactions.executeWithoutResult { editions.insert(edition) } }

  private fun readerTagsOf(reader: Reader, edition: Edition, names: List<TagName>): ReaderTags =
    ReaderTags(ReaderTagsId.new(), reader.id, edition.id, TagNames.of(names).shouldNotBeNull(), CREATED_AT)

  private fun stored(readerTags: ReaderTags): ReaderTags =
    readerTags.also { transactions.executeWithoutResult { readerTagsRepository.insert(readerTags) } }

  private fun underWay(write: (TransactionStatus) -> Unit): WriteUnderWay {
    val written = CountDownLatch(1)
    val committing = CountDownLatch(1)
    val done = started { status ->
      write(status)
      written.countDown()
      committing.await(WAIT_AT_MOST, SECONDS)
    }
    check(written.await(WAIT_AT_MOST, SECONDS)) { "the write under way never wrote" }
    return WriteUnderWay(committing, done)
  }

  private fun started(write: (TransactionStatus) -> Unit): CompletableFuture<Unit> =
    supplyAsync({ transactions.executeWithoutResult(write) }, threads)

  private fun untilBlocked(backends: Int) {
    val deadline = Instant.now().plusSeconds(WAIT_AT_MOST)
    while (blockedBackends() < backends) {
      check(Instant.now().isBefore(deadline)) { "$backends backends never waited on a lock" }
      Thread.sleep(POLLING_EVERY)
    }
  }

  private fun blockedBackends(): Int =
    jdbcClient
      .sql(
        """
        SELECT COUNT(*) FROM pg_stat_activity
        WHERE datname = CURRENT_DATABASE() AND wait_event_type = 'Lock'
        """,
      )
      .query(Int::class.java)
      .single()

  private fun holdingManga(status: TransactionStatus) {
    jdbcClient
      .sql("SELECT tag_name.id FROM tag_name WHERE tag_name.name = :name FOR UPDATE")
      .param("name", MANGA_TAG.value)
      .query(UUID::class.java)
      .single()
    status.setRollbackOnly()
  }

  private fun ReaderTags.named(names: List<TagName>): ReaderTags =
    copy(names = TagNames.of(names).shouldNotBeNull())
}

private val MANGA_TAG = TagName("manga")

private const val WAIT_AT_MOST = 5L

private val PIRATES_TAG = TagName("pirates")

private val TO_LEND_TAG = TagName("à prêter")

private val FAVOURITE_TAG = TagName("coup de cœur")

private const val READ_AT_MOST = 1L

private val CREATED_AT = Instant.parse("2026-12-09T09:30:00.123456Z")

private class WriteUnderWay(private val committing: CountDownLatch, private val done: CompletableFuture<Unit>) {
  fun commit() {
    committing.countDown()
    done.get(WAIT_AT_MOST, SECONDS)
  }
}

private const val POLLING_EVERY = 10L
