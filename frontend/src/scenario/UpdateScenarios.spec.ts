import { fireEvent, within } from "@testing-library/dom";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  type Mock,
  vi,
} from "vitest";
import type { App } from "vue";
import { createLibrisApp } from "../createLibrisApp";
import { FakeAuthorsApi } from "../fixture/FakeAuthorsApi";
import { FakeBarcodeScanner } from "../fixture/FakeBarcodeScanner";
import { FakeBeepSetting } from "../fixture/FakeBeepSetting";
import { FakeBeeper } from "../fixture/FakeBeeper";
import { FakeBookshelfApi } from "../fixture/FakeBookshelfApi";
import { FakeBookshelvesApi } from "../fixture/FakeBookshelvesApi";
import { FakeCatalogueApi } from "../fixture/FakeCatalogueApi";
import { FakeCopiesApi } from "../fixture/FakeCopiesApi";
import { FakeEditionsApi } from "../fixture/FakeEditionsApi";
import { FakeIsbnApi } from "../fixture/FakeIsbnApi";
import { FakeMeApi } from "../fixture/FakeMeApi";
import { FakeReadersApi } from "../fixture/FakeReadersApi";
import { FakeReadingsApi } from "../fixture/FakeReadingsApi";
import { FakeSearchApi } from "../fixture/FakeSearchApi";
import { FakeSeriesApi } from "../fixture/FakeSeriesApi";
import { FakeTagsApi } from "../fixture/FakeTagsApi";
import { lea } from "../fixture/Readers";
import { ServiceWorkerAppUpdate } from "../infra/pwa/ServiceWorkerAppUpdate";

describe("Update", () => {
  const host = document.createElement("div");
  let app: App;
  let fakeNavigator: { serviceWorker?: FakeContainer };

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    fakeNavigator = {};
  });

  afterEach(() => {
    app.unmount();
    window.history.replaceState(null, "", "/");
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("S1 A new version is ready", async () => {
    // Given
    const browser = browserRunsTheApp();
    const screen = open("/");
    await screen.findByText("Bonjour Léa");

    // When
    await browser.aNewerVersionIsFound();

    // Then
    await screen.findByText("Nouvelle version disponible");
    expect(screen.getByRole("button", { name: "Mettre à jour" })).toBeDefined();
    expect(screen.getByText("Bonjour Léa")).toBeDefined();
  });

  it("S2 The reader updates", async () => {
    // Given
    const browser = browserRunsTheApp();
    const screen = open("/");
    const newWorker = await browser.aNewerVersionIsFound();
    await screen.findByText("Nouvelle version disponible");

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Mettre à jour" }),
    );

    // Then
    await screen.findByText("Mise à jour…");
    expect(newWorker.postMessage).toHaveBeenCalledTimes(1);
    expect(newWorker.postMessage).toHaveBeenCalledWith({
      type: "SKIP_WAITING",
    });
    expect(screen.queryByRole("button", { name: "Mettre à jour" })).toBeNull();
  });

  it("S4 Nothing new", async () => {
    // Given
    browserRunsTheApp();

    // When
    const screen = open("/");
    await screen.findByText("Bonjour Léa");

    // Then
    expect(screen.queryByText("Nouvelle version disponible")).toBeNull();
    expect(screen.queryByText("Mise à jour…")).toBeNull();
  });

  function browserRunsTheApp() {
    const container = new EventTarget() as FakeContainer;
    container.controller = aWorker("activated");
    const registration = new EventTarget() as FakeRegistration;
    registration.installing = null;
    registration.waiting = null;
    registration.update = () => Promise.resolve();
    container.register = () => Promise.resolve(registration);
    fakeNavigator.serviceWorker = container;

    return {
      async aNewerVersionIsFound() {
        const worker = aWorker("installing");
        worker.postMessage.mockImplementation((message: { type: string }) => {
          if (message.type === "SKIP_WAITING") {
            worker.state = "activated";
            registration.waiting = null;
            container.controller = worker;
            container.dispatchEvent(new Event("controllerchange"));
          }
        });
        registration.installing = worker;
        registration.dispatchEvent(new Event("updatefound"));
        await Promise.resolve();
        worker.state = "installed";
        registration.installing = null;
        registration.waiting = worker;
        worker.dispatchEvent(new Event("statechange"));
        await Promise.resolve();
        return worker;
      },
    };
  }

  type FakeWorker = EventTarget & {
    state: string;
    postMessage: Mock<(message: { type: string }) => void>;
  };

  type FakeRegistration = EventTarget & {
    installing: FakeWorker | null;
    waiting: FakeWorker | null;
    update: () => Promise<void>;
  };

  type FakeContainer = EventTarget & {
    controller: FakeWorker | null;
    register: () => Promise<FakeRegistration>;
  };

  function aWorker(state: string): FakeWorker {
    const worker = new EventTarget() as FakeWorker;
    worker.state = state;
    worker.postMessage = vi.fn();
    return worker;
  }

  function aVisiblePage() {
    return Object.assign(new EventTarget(), {
      visibilityState: "visible" as const,
    });
  }

  function open(path: string) {
    window.history.replaceState(null, "", path);
    app = createLibrisApp(
      {
        meApi: new FakeMeApi(lea),
        isbnApi: new FakeIsbnApi({
          outcome: "problem",
          type: "/problems/not-found",
        }),
        bookshelfApi: new FakeBookshelfApi(
          new Error("no add in this scenario"),
        ),
        barcodeScanner: new FakeBarcodeScanner(false),
        appUpdate: new ServiceWorkerAppUpdate(
          () => {},
          aVisiblePage(),
          fakeNavigator,
        ),
        catalogueApi: new FakeCatalogueApi([]),
        bookshelvesApi: new FakeBookshelvesApi({ readerBookshelves: [] }),
        readersApi: new FakeReadersApi([]),
        seriesApi: new FakeSeriesApi([]),
        copiesApi: new FakeCopiesApi(new Error("no removal in this scenario")),
        beeper: new FakeBeeper(),
        beepSetting: new FakeBeepSetting(),
        authorsApi: new FakeAuthorsApi([]),
        editionsApi: new FakeEditionsApi(new Error("no save in this scenario")),
        searchApi: new FakeSearchApi(),
        readingsApi: new FakeReadingsApi(),
        tagsApi: new FakeTagsApi(),
      },
      "sha-abc1234",
    );
    app.mount(host);
    return within(host);
  }
});
