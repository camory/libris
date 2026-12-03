import { ref, type Ref } from "vue";

export function useListNames(ask: () => Promise<string[]>): {
  names: Ref<string[] | null>;
  list: () => Promise<void>;
} {
  const names = ref<string[] | null>(null);
  let latest = 0;

  async function list() {
    const asked = ++latest;
    const answer = await ask().catch(() => null);
    if (asked !== latest) return;
    names.value = answer;
  }

  return { names, list };
}
