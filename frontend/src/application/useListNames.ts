import { shallowRef, type Ref } from "vue";

export function useListNames<T>(ask: () => Promise<T[]>): {
  names: Ref<T[] | null>;
  list: () => Promise<void>;
} {
  const names = shallowRef<T[] | null>(null);
  let latest = 0;

  async function list() {
    const asked = ++latest;
    const answer = await ask().catch(() => null);
    if (asked !== latest) return;
    names.value = answer;
  }

  return { names, list };
}
