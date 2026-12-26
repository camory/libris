package fr.amory.libris.bibliography.fixture

import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.ContributionRole.ARTIST
import fr.amory.libris.bibliography.domain.ContributionRole.WRITER
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.SeriesEntry
import fr.amory.libris.bibliography.domain.photoscan.ScannedPreview

val MURENA_14_SCANNED = ScannedPreview.of(
  isbn = isbnOf("9782505145516"),
  kind = BD,
  title = "À l'ombre de Mithra",
  subtitle = null,
  contributions = Contributions.of(listOf(Contribution("Jean Dufaux", WRITER), Contribution("Jérémy", ARTIST))),
  series = SeriesEntry("Murena", 14),
  collection = null,
  publisher = "Dargaud",
  publicationYear = 2026,
  language = "fr",
  summary = null,
)
