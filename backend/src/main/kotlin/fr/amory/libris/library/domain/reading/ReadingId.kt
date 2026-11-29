package fr.amory.libris.library.domain.reading

import com.fasterxml.uuid.Generators
import java.util.UUID

@JvmInline
value class ReadingId(val value: UUID) {
  companion object {
    fun new(): ReadingId =
      ReadingId(Generators.timeBasedEpochGenerator().generate())
  }
}
