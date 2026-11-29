package fr.amory.libris.library.domain.reading

@JvmInline
value class Rating(val value: Int) {
  companion object {
    fun of(value: Int): Rating? =
      Rating(value)
  }
}
