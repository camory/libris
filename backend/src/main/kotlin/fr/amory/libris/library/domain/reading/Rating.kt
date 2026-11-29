package fr.amory.libris.library.domain.reading

@JvmInline
value class Rating(val value: Int) {
  companion object {
    private val STARS = 1..5

    fun of(value: Int): Rating? =
      value.takeIf { it in STARS }?.let { Rating(it) }
  }
}
