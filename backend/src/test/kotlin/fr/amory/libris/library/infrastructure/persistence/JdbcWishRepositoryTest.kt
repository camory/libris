package fr.amory.libris.library.infrastructure.persistence

import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.domain.edition.Edition
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.infrastructure.persistence.JdbcEditionRepository
import fr.amory.libris.fixture.JdbcSliceTest
import fr.amory.libris.library.domain.reader.Reader
import fr.amory.libris.library.domain.wish.Wish
import fr.amory.libris.library.domain.wish.WishId
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.collections.shouldContainExactlyInAnyOrder
import io.kotest.matchers.nulls.shouldBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import java.time.Instant

@JdbcSliceTest
class JdbcWishRepositoryTest @Autowired constructor(
  private val wishes: JdbcWishRepository,
  private val readers: JdbcReaderRepository,
  private val editions: JdbcEditionRepository) {
  @Test
  fun `a wish inserted is found by its reader`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val wish = Wish(WishId.new(), lea.id, romanceDawn().id, WISHED_AT)

    // When
    wishes.findOrInsert(wish)

    // Then
    wishes.findByReader(lea.id) shouldBe listOf(wish)
  }

  @Test
  fun `a second wish of one reader and edition answers the first, the only one kept`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val first = Wish(WishId.new(), lea.id, edition.id, WISHED_AT)
    wishes.findOrInsert(first)

    // When
    val kept = wishes.findOrInsert(Wish(WishId.new(), lea.id, edition.id, WISHED_AT.plusSeconds(60)))

    // Then
    kept shouldBe first
    wishes.findByReader(lea.id) shouldBe listOf(first)
  }

  @Test
  fun `another reader's wish for the edition is not among the reader's`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    val leas = Wish(WishId.new(), lea.id, edition.id, WISHED_AT)
    wishes.findOrInsert(leas)
    wishes.findOrInsert(Wish(WishId.new(), sam.id, edition.id, WISHED_AT))

    // When
    val found = wishes.findByReader(lea.id)

    // Then
    found shouldBe listOf(leas)
  }

  @Test
  fun `the wishes of several readers are found by them, a third reader's wish left out`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val tom = readerOf("tom", "Tom")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    val leas = Wish(WishId.new(), lea.id, edition.id, WISHED_AT)
    val toms = Wish(WishId.new(), tom.id, edition.id, WISHED_AT)
    wishes.findOrInsert(leas)
    wishes.findOrInsert(toms)
    wishes.findOrInsert(Wish(WishId.new(), sam.id, edition.id, WISHED_AT))

    // When
    val found = wishes.findByReaderIds(listOf(lea.id, tom.id))

    // Then
    found shouldContainExactlyInAnyOrder listOf(leas, toms)
  }

  @Test
  fun `no reader finds no wish`() {
    wishes.findByReaderIds(emptyList()) shouldBe emptyList()
  }

  @Test
  fun `a reader's wish for an edition is found by the two, their wish for another edition left out`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val edition = romanceDawn()
    val wish = Wish(WishId.new(), lea.id, edition.id, WISHED_AT)
    wishes.findOrInsert(Wish(WishId.new(), lea.id, romanceDawn().id, WISHED_AT))
    wishes.findOrInsert(wish)

    // When
    val found = wishes.findByReaderAndEdition(lea.id, edition.id)

    // Then
    found shouldBe wish
  }

  @Test
  fun `a reader finds no wish for an edition another reader wishes`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    wishes.findOrInsert(Wish(WishId.new(), lea.id, edition.id, WISHED_AT))

    // When
    val found = wishes.findByReaderAndEdition(sam.id, edition.id)

    // Then
    found.shouldBeNull()
  }

  @Test
  fun `the wishes for an edition are found by it, a wish for another edition left out`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    val leas = Wish(WishId.new(), lea.id, edition.id, WISHED_AT)
    val sams = Wish(WishId.new(), sam.id, edition.id, WISHED_AT)
    wishes.findOrInsert(leas)
    wishes.findOrInsert(sams)
    wishes.findOrInsert(Wish(WishId.new(), lea.id, romanceDawn().id, WISHED_AT))

    // When
    val found = wishes.findByEditionId(edition.id)

    // Then
    found shouldContainExactlyInAnyOrder listOf(leas, sams)
  }

  @Test
  fun `a wish deleted is found no more, another reader's wish for its edition stays`() {
    // Given
    val lea = readerOf("lea", "Léa")
    val sam = readerOf("sam", "Sam")
    val edition = romanceDawn()
    val leas = Wish(WishId.new(), lea.id, edition.id, WISHED_AT)
    val sams = Wish(WishId.new(), sam.id, edition.id, WISHED_AT)
    wishes.findOrInsert(leas)
    wishes.findOrInsert(sams)

    // When
    wishes.delete(leas.id)

    // Then
    wishes.findByReaderAndEdition(lea.id, edition.id).shouldBeNull()
    wishes.findByReaderAndEdition(sam.id, edition.id) shouldBe sams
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
}

private val WISHED_AT = Instant.parse("2026-12-28T18:04:11.123456Z")
