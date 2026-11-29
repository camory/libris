package fr.amory.libris.web.reading

import fr.amory.libris.library.domain.reading.ReadingState
import fr.amory.libris.library.domain.reading.ReadingState.READING
import fr.amory.libris.library.domain.reading.ReadingState.TO_READ

private val LISTED = listOf(TO_READ, READING)

fun listedStateOf(text: String?): ReadingState? =
  LISTED.find { it.name == text }
