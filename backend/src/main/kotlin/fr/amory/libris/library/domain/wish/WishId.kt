package fr.amory.libris.library.domain.wish

import com.fasterxml.uuid.Generators
import java.util.UUID

@JvmInline
value class WishId(val value: UUID) {
  companion object {
    fun new(): WishId =
      WishId(Generators.timeBasedEpochGenerator().generate())
  }
}
