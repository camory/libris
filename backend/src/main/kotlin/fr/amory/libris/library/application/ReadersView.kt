package fr.amory.libris.library.application

import fr.amory.libris.library.application.catalogue.ReaderReading
import fr.amory.libris.library.application.tag.Tag
import fr.amory.libris.library.application.wish.ReaderWish
import fr.amory.libris.library.domain.reading.Reading
import fr.amory.libris.library.domain.wish.Wish

data class ReadersView(
  val reading: Reading?,
  val readings: List<ReaderReading>,
  val tags: List<Tag>,
  val wish: Wish?,
  val wishes: List<ReaderWish>)
