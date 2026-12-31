package fr.amory.libris.library.application.wish

import fr.amory.libris.library.domain.wish.Wish

sealed class WishEditionResult {
  data class Wished(val wish: Wish) : WishEditionResult()

  data object NoSuchEdition : WishEditionResult()
}
