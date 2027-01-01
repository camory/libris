import { createRouter, createWebHistory } from "vue-router";
import BookshelfView from "./views/bookshelf/BookshelfView.vue";
import CatalogueView from "./views/catalogue/CatalogueView.vue";
import EditionPageView from "./views/editionPage/EditionPageView.vue";
import HomeView from "./views/home/HomeView.vue";
import IsbnView from "./views/isbn/IsbnView.vue";
import SeriesView from "./views/series/SeriesView.vue";
import SeriesPageView from "./views/seriesPage/SeriesPageView.vue";
import WishesView from "./views/wishes/WishesView.vue";

export function createLibrisRouter() {
  return createRouter({
    history: createWebHistory(),
    routes: [
      {
        path: "/",
        children: [
          { path: "", component: HomeView },
          { path: "bookshelves/:id", component: BookshelfView, props: true },
        ],
      },
      { path: "/isbn", component: IsbnView },
      {
        path: "/catalogue",
        children: [
          {
            path: "",
            component: CatalogueView,
            props: (route) => ({
              query: typeof route.query.q === "string" ? route.query.q : "",
              tag: typeof route.query.tag === "string" ? route.query.tag : "",
              bookshelfId:
                typeof route.query.bibliotheque === "string"
                  ? route.query.bibliotheque
                  : "",
            }),
          },
          {
            path: "series",
            component: SeriesView,
            props: (route) => ({
              query: typeof route.query.q === "string" ? route.query.q : "",
              bookshelfId:
                typeof route.query.bibliotheque === "string"
                  ? route.query.bibliotheque
                  : "",
            }),
          },
          { path: "series/:id", component: SeriesPageView, props: true },
          { path: "editions/:id", component: EditionPageView, props: true },
        ],
      },
      {
        path: "/wishes",
        children: [
          {
            path: "",
            component: WishesView,
            props: (route) => ({
              readerId:
                typeof route.query.reader === "string"
                  ? route.query.reader
                  : "",
            }),
          },
          { path: "editions/:id", component: EditionPageView, props: true },
        ],
      },
    ],
  });
}
