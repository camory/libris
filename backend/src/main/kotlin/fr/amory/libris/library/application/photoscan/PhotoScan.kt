package fr.amory.libris.library.application.photoscan

import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult
import fr.amory.libris.library.application.CopyOnBookshelf
import fr.amory.libris.library.application.ReadersView

data class PhotoScan(
  val answer: PhotoScanResult,
  val copies: List<CopyOnBookshelf>,
  val readersView: ReadersView)
