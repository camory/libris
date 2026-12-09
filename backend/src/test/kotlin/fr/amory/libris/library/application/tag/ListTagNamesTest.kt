package fr.amory.libris.library.application.tag

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.bookshelf.Bookshelf
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.bookshelf.BookshelfName
import fr.amory.libris.library.domain.bookshelf.Membership
import fr.amory.libris.library.domain.bookshelf.MembershipRole.OWNER
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.ReaderTags
import fr.amory.libris.library.domain.tag.ReaderTagsId
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.tag.TagNames
import fr.amory.libris.library.fixture.BookshelvesInMemory
import fr.amory.libris.library.fixture.CopiesInMemory
import fr.amory.libris.library.fixture.ReaderTagsInMemory
import fr.amory.libris.library.fixture.bookshelfOf
import fr.amory.libris.library.fixture.copyOn
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import java.time.Instant

class ListTagNamesTest {
  private val bookshelves = BookshelvesInMemory()
  private val copies = CopiesInMemory()
  private val readerTagsRepository = ReaderTagsInMemory()
  private val listTagNames = ListTagNames(bookshelves, copies, readerTagsRepository)

  @Test
  fun `the names any reader put on the editions of the reader's catalogue are theirs to see, no other edition's`() {
    // Given
    copies.insert(copyOn(bookshelfOf(Membership(LEA, OWNER)), ROMANCE_DAWN))
    copies.insert(copyOn(bookshelfOf(Membership(SAM, OWNER)), LA_SERPE_D_OR))
    tagged(TOM, ROMANCE_DAWN, PIRATES)
    tagged(SAM, LA_SERPE_D_OR, GAULOIS)

    // When
    val names = listTagNames(LEA)

    // Then
    names shouldBe listOf(PIRATES)
  }

  @Test
  fun `the names the reader put on an edition outside their catalogue stay theirs to see`() {
    // Given
    tagged(LEA, LE_FILS_D_ASTERIX, A_PRETER)

    // When
    val names = listTagNames(LEA)

    // Then
    names shouldBe listOf(A_PRETER)
  }

  @Test
  fun `a name put by several readers and on several editions is answered once`() {
    // Given
    copies.insert(copyOn(bookshelfOf(Membership(LEA, OWNER)), ROMANCE_DAWN))
    tagged(LEA, ROMANCE_DAWN, MANGA)
    tagged(TOM, ROMANCE_DAWN, MANGA)
    tagged(LEA, LE_FILS_D_ASTERIX, MANGA)

    // When
    val names = listTagNames(LEA)

    // Then
    names shouldBe listOf(MANGA)
  }

  private fun bookshelfOf(vararg memberships: Membership): Bookshelf =
    bookshelfOf(BookshelfId.new(), BookshelfName("Bibliothèque"), memberships.toList()).also { bookshelves.insert(it) }

  private fun tagged(readerId: ReaderId, editionId: EditionId, name: TagName) {
    val names = TagNames.of(listOf(name)).shouldNotBeNull()
    readerTagsRepository.insert(ReaderTags(ReaderTagsId.new(), readerId, editionId, names, CREATED_AT))
  }
}

private val LEA = ReaderId.new()

private val ROMANCE_DAWN = EditionId.new()

private val SAM = ReaderId.new()

private val LA_SERPE_D_OR = EditionId.new()

private val TOM = ReaderId.new()

private val PIRATES = TagName("pirates")

private val GAULOIS = TagName("gaulois")

private val LE_FILS_D_ASTERIX = EditionId.new()

private val A_PRETER = TagName("à prêter")

private val MANGA = TagName("manga")

private val CREATED_AT = Instant.parse("2026-12-09T09:30:00Z")
