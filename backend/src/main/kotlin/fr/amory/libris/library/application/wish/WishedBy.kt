package fr.amory.libris.library.application.wish

import fr.amory.libris.library.application.catalogue.HeldEdition

data class WishedBy(
  val edition: HeldEdition,
  val wishes: List<ReaderWish>)
