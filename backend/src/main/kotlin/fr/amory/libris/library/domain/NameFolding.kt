package fr.amory.libris.library.domain

import java.text.Normalizer
import java.text.Normalizer.Form.NFD

internal fun folded(name: String): String =
  Normalizer
    .normalize(name, NFD)
    .replace(COMBINING_MARKS, "")
    .lowercase()
    .replace("œ", "oe")
    .replace("æ", "ae")

private val COMBINING_MARKS = Regex("\\p{Mn}")
