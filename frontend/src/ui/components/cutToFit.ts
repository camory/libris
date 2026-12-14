export function cutToFit(name: string, fits: (text: string) => boolean) {
  let kept = name.length - 1;
  while (kept > 0 && !fits(`${name.slice(0, kept)}…`)) {
    kept -= 1;
  }
  return `${name.slice(0, kept)}…`;
}
