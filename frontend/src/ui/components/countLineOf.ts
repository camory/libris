import type { ComposerTranslation } from "vue-i18n";
import type { Series } from "../../domain/Series";

export function countLineOf(series: Series, t: ComposerTranslation): string {
  const count = t(
    `series.count.${series.kind}`,
    { count: series.editionCount },
    series.editionCount,
  );
  return series.sharesName
    ? t("series.kindAndCount", {
        kind: t(`series.kind.${series.kind}`),
        count,
      })
    : count;
}
