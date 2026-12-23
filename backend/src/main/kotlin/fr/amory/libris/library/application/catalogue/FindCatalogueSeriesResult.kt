package fr.amory.libris.library.application.catalogue

sealed class FindCatalogueSeriesResult {
  data class Found(val series: CatalogueSeries, val editions: List<HeldEdition>) : FindCatalogueSeriesResult()

  data object NoSuchSeries : FindCatalogueSeriesResult()
}
