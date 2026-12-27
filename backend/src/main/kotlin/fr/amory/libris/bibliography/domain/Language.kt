package fr.amory.libris.bibliography.domain

@JvmInline
value class Language(val value: String) {
  companion object {
    fun of(text: String): Language? =
      Language(text)
  }
}
