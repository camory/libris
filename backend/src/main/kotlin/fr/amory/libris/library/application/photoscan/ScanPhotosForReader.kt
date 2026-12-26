package fr.amory.libris.library.application.photoscan

import fr.amory.libris.bibliography.application.photoscan.PhotoScanResult.Held
import fr.amory.libris.bibliography.application.photoscan.ScanPhotos
import fr.amory.libris.library.application.ReadersView
import fr.amory.libris.library.application.readersCopiesOf
import fr.amory.libris.library.domain.bookshelf.BookshelfRepository
import fr.amory.libris.library.domain.copy.CopyRepository
import fr.amory.libris.library.domain.reader.ReaderId
import org.springframework.stereotype.Service

@Service
class ScanPhotosForReader(
  private val scanPhotos: ScanPhotos,
  private val copies: CopyRepository,
  private val bookshelves: BookshelfRepository) {
  operator fun invoke(readerId: ReaderId, photos: List<ByteArray>): PhotoScan {
    val answer = scanPhotos(photos)
    val readersCopies = if (answer is Held) readersCopiesOf(bookshelves, copies, readerId, answer.id) else emptyList()
    return PhotoScan(answer, readersCopies, ReadersView(null, emptyList(), emptyList()))
  }
}
