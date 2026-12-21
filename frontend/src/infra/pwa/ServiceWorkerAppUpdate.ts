import type { AppUpdate } from "../../application/AppUpdate";

export const betweenChecks = 3_600_000;

type Page = {
  readonly visibilityState: DocumentVisibilityState;
  addEventListener(type: "visibilitychange", listener: () => void): void;
};

type VersionWorker = {
  readonly state: string;
  postMessage(message: { type: "SKIP_WAITING" }): void;
  addEventListener(type: "statechange", listener: () => void): void;
};

type Registration = {
  readonly waiting: VersionWorker | null;
  readonly installing: VersionWorker | null;
  update(): Promise<unknown>;
  addEventListener(type: "updatefound", listener: () => void): void;
};

type Workers = {
  readonly controller: object | null;
  register(url: string): Promise<Registration>;
  addEventListener(type: "controllerchange", listener: () => void): void;
};

type Browser = { readonly serviceWorker?: Workers };

export class ServiceWorkerAppUpdate implements AppUpdate {
  private announce: (() => void) | null = null;
  private waiting: VersionWorker | null = null;
  private reloaded = false;
  private registration: Registration | null = null;
  private pendingCheck: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly reload: () => void,
    private readonly page: Page,
    private readonly browser: Browser,
  ) {
    const workers = this.browser.serviceWorker;
    if (workers === undefined) {
      return;
    }
    workers.addEventListener("controllerchange", () => {
      this.takeOver();
    });
    this.page.addEventListener("visibilitychange", () => {
      if (this.page.visibilityState === "visible") {
        this.check();
      } else {
        this.cancelCheck();
      }
    });
    workers
      .register("/sw.js")
      .then((registration) => {
        this.watch(registration);
      })
      .catch(() => {});
  }

  onNewVersion(announce: () => void): void {
    this.announce = announce;
    if (this.waiting !== null) {
      announce();
    }
  }

  install(): void {
    this.waiting?.postMessage({ type: "SKIP_WAITING" });
  }

  private watch(registration: Registration): void {
    this.registration = registration;
    this.found(registration.waiting);
    this.whenInstalled(registration.installing);
    registration.addEventListener("updatefound", () => {
      this.whenInstalled(registration.installing);
    });
    this.scheduleCheck();
  }

  private whenInstalled(worker: VersionWorker | null): void {
    worker?.addEventListener("statechange", () => {
      if (worker.state === "installed") {
        this.found(worker);
      }
    });
  }

  private takeOver(): void {
    if (this.reloaded) {
      return;
    }
    this.reloaded = true;
    this.reload();
  }

  private cancelCheck(): void {
    if (this.pendingCheck !== null) {
      clearTimeout(this.pendingCheck);
      this.pendingCheck = null;
    }
  }

  private scheduleCheck(): void {
    this.cancelCheck();
    if (this.page.visibilityState !== "visible") {
      return;
    }
    this.pendingCheck = setTimeout(() => {
      this.check();
    }, betweenChecks);
  }

  private check(): void {
    this.registration?.update().catch(() => {});
    this.scheduleCheck();
  }

  private found(worker: VersionWorker | null): void {
    const controller = this.browser.serviceWorker?.controller ?? null;
    if (worker === null || controller === null) {
      return;
    }
    this.waiting = worker;
    this.announce?.();
  }
}
