package fr.amory.libris.library.application.wish

import fr.amory.libris.bibliography.application.edition.HoldEdition
import fr.amory.libris.bibliography.application.edition.NewEdition
import fr.amory.libris.library.application.ReadersView
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service

@Service
class WishNewEdition(private val holdEdition: HoldEdition) {
  @Suppress("UnusedParameter")
  operator fun invoke(readerId: ReaderId, newEdition: NewEdition): WishedEdition =
    WishedEdition(holdEdition(newEdition).id, ReadersView(null, emptyList(), emptyList()))
}
