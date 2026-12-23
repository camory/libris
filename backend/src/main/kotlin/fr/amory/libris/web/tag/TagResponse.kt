package fr.amory.libris.web.tag

import fr.amory.libris.library.application.tag.Tag

data class TagResponse(val name: String, val mine: Boolean) {
  companion object {
    fun from(tag: Tag): TagResponse =
      TagResponse(tag.name.value, tag.mine)
  }
}
