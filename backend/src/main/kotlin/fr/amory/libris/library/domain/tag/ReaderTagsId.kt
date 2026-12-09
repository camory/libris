package fr.amory.libris.library.domain.tag

import com.fasterxml.uuid.Generators
import java.util.UUID

@JvmInline
value class ReaderTagsId(val value: UUID) {
  companion object {
    fun new(): ReaderTagsId =
      ReaderTagsId(Generators.timeBasedEpochGenerator().generate())
  }
}
