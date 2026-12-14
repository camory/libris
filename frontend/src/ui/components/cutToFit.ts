export function cutToFit(name: string, fits: (text: string) => boolean) {
  let kept = name.length - 1;
  while (kept > 0 && !fits(cutAt(name, kept))) {
    kept -= 1;
  }
  return cutAt(name, kept);
}

function cutAt(name: string, kept: number) {
  return `${name.slice(0, kept).trimEnd()}…`;
}
