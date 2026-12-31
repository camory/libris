package fr.amory.libris.library.application.photoscan

import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult
import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.Held
import fr.amory.libris.bibliography.application.photoscan.ScanPhotos
import fr.amory.libris.library.application.CopyOnBookshelf
import fr.amory.libris.library.application.ReadersView
import fr.amory.libris.library.application.ReadersViewOf
import fr.amory.libris.library.application.readersCopiesOf
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service

@Service
class ScanPhotosForReader(
  private val scanPhotos: ScanPhotos,
  private val copies: CopyRepository,
  private val bookshelves: BookshelfRepository,
  private val readersViewOf: ReadersViewOf) {
  operator fun invoke(readerId: ReaderId, photos: List<ByteArray>): PhotoScan {
    val answer = scanPhotos(photos)
    val readersCopies = copiesVisibleTo(readerId, answer)
    if (answer !is Held || readersCopies.isEmpty()) return withoutCopy(answer)
    return PhotoScan(answer, readersCopies, readersViewOf(readerId, answer.heldPreview.id, readersCopies))
  }

  private fun copiesVisibleTo(readerId: ReaderId, answer: PhotoScanResult): List<CopyOnBookshelf> =
    if (answer is Held) readersCopiesOf(bookshelves, copies, readerId, answer.heldPreview.id) else emptyList()

  private fun withoutCopy(answer: PhotoScanResult): PhotoScan =
    PhotoScan(answer, emptyList(), ReadersView(null, emptyList(), emptyList(), null))
}
