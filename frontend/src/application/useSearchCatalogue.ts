import { ref, type Ref } from "vue";
import type { Edition } from "../domain/Edition";
import { searchQueryOf } from "../domain/SearchQuery";
import type { SearchApi, SearchPage } from "./SearchApi";

export type SearchState =
  | { status: "ready" }
  | { status: "found"; editions: Edition[]; loadingMore: boolean }
  | {
      status: "near";
      query: string;
      bookshelfId?: string;
      editions: Edition[];
      loadingMore: boolean;
    }
  | { status: "nothing"; query: string; bookshelfId?: string }
  | {
      status: "unavailable";
      query: string;
      bookshelfId?: string;
      editions: Edition[];
      near: boolean;
    };

export function useSearchCatalogue(searchApi: SearchApi): {
  state: Ref<SearchState>;
  search: (text: string, bookshelfId?: string) => Promise<void>;
  searchMore: () => Promise<void>;
} {
  const state = ref<SearchState>({ status: "ready" });
  let searched = "";
  let searchedBookshelfId: string | undefined;
  let next: string | null = null;
  let latest = 0;
  let shownSearch = 0;

  async function search(text: string, bookshelfId?: string) {
    const asked = ++latest;
    const query = searchQueryOf(text);
    if (query === null) {
      state.value = { status: "ready" };
      return;
    }
    const page = await pageOf(query, null, bookshelfId);
    if (asked !== latest) return;
    if (page === null) {
      state.value = { status: "unavailable", query, editions: [], near: false };
      return;
    }
    shownSearch = asked;
    searched = query;
    searchedBookshelfId = bookshelfId;
    next = page.next;
    state.value = stateOf(query, page, bookshelfId);
  }

  async function searchMore() {
    const shown = state.value;
    if (shown.status !== "found" && shown.status !== "near") return;
    if (next === null || shown.loadingMore) return;
    state.value = { ...shown, loadingMore: true };
    const extended = shownSearch;
    const page = await pageOf(searched, next, searchedBookshelfId);
    if (extended !== latest) return;
    if (page === null) {
      state.value = {
        status: "unavailable",
        query: searched,
        bookshelfId: searchedBookshelfId,
        editions: shown.editions,
        near: shown.status === "near",
      };
      return;
    }
    next = page.next;
    state.value = stateOf(
      searched,
      {
        ...page,
        editions: [...shown.editions, ...page.editions],
        near: shown.status === "near",
      },
      searchedBookshelfId,
    );
  }

  function pageOf(query: string, after: string | null, bookshelfId?: string) {
    return searchApi.search(query, after, bookshelfId).catch(() => null);
  }

  return { state, search, searchMore };
}

function stateOf(
  query: string,
  page: SearchPage,
  bookshelfId?: string,
): SearchState {
  if (page.editions.length === 0)
    return { status: "nothing", query, bookshelfId };
  if (page.near)
    return {
      status: "near",
      query,
      bookshelfId,
      editions: page.editions,
      loadingMore: false,
    };
  return { status: "found", editions: page.editions, loadingMore: false };
}
