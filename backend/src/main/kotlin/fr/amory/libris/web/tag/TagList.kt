package fr.amory.libris.web.tag

import fr.amory.libris.library.domain.tag.TagName

private const val MOST_TAGS = 10

fun tagListOf(texts: List<String>): List<TagName>? =
  texts
    .takeIf { it.size <= MOST_TAGS }
    ?.mapNotNull { TagName.of(it) }
    ?.takeIf { it.size == texts.size }
