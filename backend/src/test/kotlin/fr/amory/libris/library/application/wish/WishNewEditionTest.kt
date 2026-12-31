package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.application.edition.EditEdition
import fr.amory.libris.bibliography.application.edition.EditionDetails
import fr.amory.libris.bibliography.application.edition.HoldEdition
import fr.amory.libris.bibliography.application.edition.NewEdition
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.MANGA
import fr.amory.libris.bibliography.fixture.AwaitedCoversInMemory
import fr.amory.libris.bibliography.fixture.CoverWorkerObserving
import fr.amory.libris.bibliography.fixture.EditionsInMemory
import fr.amory.libris.bibliography.fixture.SeriesInMemory
import fr.amory.libris.bibliography.fixture.isbnOf
import fr.amory.libris.library.application.ReadersView
import fr.amory.libris.library.fixture.CopiesInMemory
import fr.amory.libris.library.fixture.readerNamed
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.shouldBe
import org.junit.jupiter.api.Test
import org.springframework.transaction.support.TransactionOperations.withoutTransaction

class WishNewEditionTest {
  private val editions = EditionsInMemory()
  private val seriesRepository = SeriesInMemory()
  private val copies = CopiesInMemory()
  private val holdEdition =
    HoldEdition(
      editions,
      seriesRepository,
      AwaitedCoversInMemory(),
      CoverWorkerObserving {},
      withoutTransaction(),
      EditEdition(editions, seriesRepository, withoutTransaction()),
    )
  private val wishNewEdition = WishNewEdition(holdEdition)

  @Test
  fun `an edition Libris lacks is held with no copy, and comes with no reading and no tag`() {
    // When
    val wished = wishNewEdition(LEA.id, ROMANCE_DAWN)

    // Then
    val edition = editions.stored.single()
    edition.isbn shouldBe ROMANCE_DAWN.isbn
    copies.stored.shouldBeEmpty()
    wished shouldBe WishedEdition(edition.id, ReadersView(null, emptyList(), emptyList()))
  }
}

private val LEA = readerNamed("lea", "Léa")

private val ROMANCE_DAWN = NewEdition(
  isbn = isbnOf("9782723488525"),
  details = EditionDetails(
    kind = MANGA,
    title = "Romance dawn",
    subtitle = null,
    contributions = Contributions.of(emptyList()),
    series = null,
    collection = null,
    publisher = null,
    publicationYear = null,
    language = null,
    pageCount = null,
    summary = null,
  ),
  coverSource = null,
)
