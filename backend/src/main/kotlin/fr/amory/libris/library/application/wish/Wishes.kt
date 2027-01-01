package fr.amory.libris.library.application.wish

import fr.amory.libris.library.domain.reader.Reader

data class Wishes(
  val readers: List<Reader>,
  val editions: List<WishedBy>)
