package fr.amory.libris.web.reading

import fr.amory.libris.library.domain.reading.ReadingState

fun listedStateOf(text: String?): ReadingState? =
  ReadingState.entries.find { it.name == text }
