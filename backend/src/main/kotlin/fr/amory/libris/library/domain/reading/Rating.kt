package fr.amory.libris.library.domain.reading

@JvmInline
value class Rating(val value: Int) {
  companion object {
    private const val MOST_STARS = 5

    fun of(value: Int): Rating? =
      value.takeIf { it <= MOST_STARS }?.let { Rating(it) }
  }
}
