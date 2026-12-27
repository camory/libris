package fr.amory.libris.bibliography.application.lookup

import fr.amory.libris.bibliography.domain.cover.CoverName
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.bibliography.domain.lookup.EditionPreview

data class HeldPreview(
  val id: EditionId,
  val preview: EditionPreview,
  val coverName: CoverName?)
