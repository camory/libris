package fr.amory.libris.bibliography.domain

@JvmInline
value class Language(val value: String) {
  init {
    require(PATTERN.matches(value)) { "a language is two lower-case letters" }
  }

  companion object {
    private val PATTERN = Regex("[a-z]{2}")

    fun of(text: String): Language? =
      text.takeIf { PATTERN.matches(it) }?.let { Language(it) }
  }
}
