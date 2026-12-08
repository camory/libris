package fr.amory.libris.web.tag

import fr.amory.libris.library.domain.tag.TagName

fun tagListOf(texts: List<String>): List<TagName>? =
  texts.map { TagName(it) }
