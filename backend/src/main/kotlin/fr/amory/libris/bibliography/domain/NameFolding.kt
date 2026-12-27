package fr.amory.libris.bibliography.domain

import java.text.Normalizer
import java.text.Normalizer.Form.NFD

internal fun folded(name: String): String =
  Normalizer
    .normalize(name, NFD)
    .replace(COMBINING_MARKS, "")
    .lowercase()
    .trim(' ')

private val COMBINING_MARKS = Regex("\\p{Mn}")
