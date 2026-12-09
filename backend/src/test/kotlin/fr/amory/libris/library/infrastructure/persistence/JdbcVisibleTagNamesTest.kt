package fr.amory.libris.library.infrastructure.persistence

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.BD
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
import fr.amory.libris.library.fixture.copyOn
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import java.time.Instant

@JdbcSliceTest
class JdbcVisibleTagNamesTest @Autowired constructor(
  private val visibleTagNames: JdbcVisibleTagNames,
  private val readerTagsRepository: JdbcReaderTagsRepository,
  private val copies: JdbcCopyRepository,
  private val bookshelves: JdbcBookshelfRepository,
  private val editions: JdbcEditionRepository,
  private val readers: JdbcReaderRepository) {
  @Test
  fun `the names any reader put on the editions of the reader's catalogue are found, no other edition's`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val tom = readerOf("tom", "Tom")
    val sam = readerOf("sam", "Sam")
    val romanceDawn = heldBy(lea, edition("Romance Dawn"))
    val laSerpeDOr = heldBy(sam, edition("La Serpe d'or"))
    tagged(tom, romanceDawn, PIRATES)
    tagged(sam, laSerpeDOr, GAULOIS)

    // When
    val names = visibleTagNames.findByReader(lea.id)

    // Then
    names shouldBe listOf(PIRATES)
  }

  @Test
  fun `the names the reader put on an edition outside their catalogue are found`() {
    // Given
    val lea = readerOf("lea", "Léa")
    tagged(lea, edition("Le Fils d'Astérix"), A_PRETER)

    // When
    val names = visibleTagNames.findByReader(lea.id)

    // Then
    names shouldBe listOf(A_PRETER)
  }

  @Test
  fun `a name put by several readers and on several editions is found once`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val tom = readerOf("tom", "Tom")
    val romanceDawn = heldBy(lea, edition("Romance Dawn"))
    tagged(lea, romanceDawn, MANGA)
    tagged(tom, romanceDawn, MANGA)
    tagged(lea, edition("Le Fils d'Astérix"), MANGA)

    // When
    val names = visibleTagNames.findByReader(lea.id)

    // Then
    names shouldBe listOf(MANGA)
  }

  private fun readerOf(username: String, displayName: String): Reader =
    readerNamed(username, displayName).also { readers.insert(it) }

  private fun heldBy(reader: Reader, edition: Edition): Edition {
    val bookshelf = bookshelfOwnedBy(reader).also { bookshelves.insert(it) }
    copies.insert(copyOn(bookshelf, edition.id))
    return edition
  }

  private fun edition(title: String): Edition =
    Edition(
      id = EditionId.new(),
      isbn = null,
      kind = BD,
      title = title,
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

  private fun tagged(reader: Reader, edition: Edition, name: TagName) {
    val names = TagNames.of(listOf(name)).shouldNotBeNull()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), reader.id, edition.id, names, CREATED_AT))
  }
}

private val PIRATES = TagName("pirates")

private val GAULOIS = TagName("gaulois")

private val A_PRETER = TagName("à prêter")

private val MANGA = TagName("manga")

private val CREATED_AT = Instant.parse("2026-12-09T09:30:00Z")
