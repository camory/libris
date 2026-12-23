package fr.amory.libris.library.application.tag

import fr.amory.libris.library.domain.tag.TagName

data class Tag(val name: TagName, val mine: Boolean)
