import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  type Mock,
  vi,
} from "vitest";
import {
  betweenChecks,
  ServiceWorkerAppUpdate,
} from "./ServiceWorkerAppUpdate";

const aMinute = 60_000;

describe("ServiceWorkerAppUpdate", () => {
  let page: FakePage;
  let fakeNavigator: { serviceWorker?: FakeContainer };

  beforeEach(() => {
    fakeNavigator = {};
    page = Object.assign(new EventTarget(), {
      visibilityState: "visible" as DocumentVisibilityState,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("announces the version that becomes ready while the app runs", async () => {
    // Given
    const browser = browserRunningAWorker();
    const announced = vi.fn();
    new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator).onNewVersion(
      announced,
    );
    await settled();

    // When
    await browser.aNewerVersionIsFound();
    await settled();

    // Then
    expect(announced).toHaveBeenCalledTimes(1);
  });

  it("announces the version already waiting when the app starts", async () => {
    // Given
    const browser = browserRunningAWorker();
    browser.aVersionIsAlreadyWaiting();
    const update = new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator);
    await settled();

    // When
    const announced = vi.fn();
    update.onNewVersion(announced);

    // Then
    expect(announced).toHaveBeenCalledTimes(1);
  });

  it("announces the version found before the registration settles", async () => {
    // Given
    const browser = browserRunningAWorker();
    const announced = vi.fn();
    new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator).onNewVersion(
      announced,
    );

    // When
    await browser.aNewerVersionIsFound();
    await settled();

    // Then
    expect(announced).toHaveBeenCalledTimes(1);
  });

  it("announces nothing when the new version fails to install", async () => {
    // Given
    const browser = browserRunningAWorker();
    const announced = vi.fn();
    new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator).onNewVersion(
      announced,
    );
    await settled();

    // When
    await browser.aNewerVersionFailsToInstall();
    await settled();

    // Then
    expect(announced).not.toHaveBeenCalled();
  });

  it("announces nothing when the first worker installs", async () => {
    // Given
    const browser = browserInstallingItsFirstWorker();
    const announced = vi.fn();
    new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator).onNewVersion(
      announced,
    );
    await settled();

    // When
    await browser.aNewerVersionIsFound();
    await settled();

    // Then
    expect(announced).not.toHaveBeenCalled();
  });

  it("tells the waiting worker to take over on the order", async () => {
    // Given
    const browser = browserRunningAWorker();
    const reload = vi.fn();
    const update = new ServiceWorkerAppUpdate(reload, page, fakeNavigator);
    update.onNewVersion(vi.fn());
    await settled();
    const newWorker = await browser.aNewerVersionIsFound();
    await settled();

    // When
    update.install();

    // Then
    expect(newWorker.postMessage).toHaveBeenCalledTimes(1);
    expect(newWorker.postMessage).toHaveBeenCalledWith({
      type: "SKIP_WAITING",
    });
    expect(reload).not.toHaveBeenCalled();
  });

  it("reloads once when the new worker takes control", async () => {
    // Given
    const browser = browserRunningAWorker();
    const reload = vi.fn();
    new ServiceWorkerAppUpdate(reload, page, fakeNavigator);
    await settled();

    // When
    browser.theNewWorkerTakesControl();

    // Then
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("reloads no more than once", async () => {
    // Given
    const browser = browserRunningAWorker();
    const reload = vi.fn();
    new ServiceWorkerAppUpdate(reload, page, fakeNavigator);
    await settled();
    browser.theNewWorkerTakesControl();

    // When
    browser.theNewWorkerTakesControl();

    // Then
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("does nothing where the browser has no service worker", () => {
    // Given
    const announced = vi.fn();

    // When
    const update = new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator);
    update.onNewVersion(announced);
    update.install();

    // Then
    expect(announced).not.toHaveBeenCalled();
  });

  it("announces nothing when the registration fails", async () => {
    // Given
    browserRefusingToRegister();
    const announced = vi.fn();

    // When
    new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator).onNewVersion(
      announced,
    );
    await settled();

    // Then
    expect(announced).not.toHaveBeenCalled();
  });

  it("asks for a newer version an hour after it registered", async () => {
    // Given
    vi.useFakeTimers();
    const browser = browserRunningAWorker();
    new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator);
    await vi.advanceTimersByTimeAsync(0);

    // When
    await vi.advanceTimersByTimeAsync(betweenChecks);

    // Then
    expect(browser.asked).toHaveBeenCalledTimes(1);
  });

  it("asks nothing before the hour is up", async () => {
    // Given
    vi.useFakeTimers();
    const browser = browserRunningAWorker();
    new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator);
    await vi.advanceTimersByTimeAsync(0);

    // When
    await vi.advanceTimersByTimeAsync(betweenChecks - aMinute);

    // Then
    expect(browser.asked).not.toHaveBeenCalled();
  });

  it("asks again an hour after the last check", async () => {
    // Given
    vi.useFakeTimers();
    const browser = browserRunningAWorker();
    new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator);
    await vi.advanceTimersByTimeAsync(0);

    // When
    await vi.advanceTimersByTimeAsync(2 * betweenChecks);

    // Then
    expect(browser.asked).toHaveBeenCalledTimes(2);
  });

  it("asks the server when the app comes back to the foreground", async () => {
    // Given
    vi.useFakeTimers();
    const browser = browserRunningAWorker();
    new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator);
    await vi.advanceTimersByTimeAsync(0);
    theAppGoesToTheBackground();

    // When
    theAppComesBackToTheForeground();
    await vi.advanceTimersByTimeAsync(0);

    // Then
    expect(browser.asked).toHaveBeenCalledTimes(1);
  });

  it("starts the hour again when it checks on coming back", async () => {
    // Given
    vi.useFakeTimers();
    const browser = browserRunningAWorker();
    new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator);
    await vi.advanceTimersByTimeAsync(betweenChecks / 2);
    theAppGoesToTheBackground();
    theAppComesBackToTheForeground();
    await vi.advanceTimersByTimeAsync(0);

    // When
    await vi.advanceTimersByTimeAsync(betweenChecks - aMinute);
    const beforeTheHourWasUp = browser.asked.mock.calls.length;
    await vi.advanceTimersByTimeAsync(aMinute);

    // Then
    expect(beforeTheHourWasUp).toBe(1);
    expect(browser.asked).toHaveBeenCalledTimes(2);
  });

  it("asks nothing while the app is hidden", async () => {
    // Given
    vi.useFakeTimers();
    const browser = browserRunningAWorker();
    new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator);
    await vi.advanceTimersByTimeAsync(0);

    // When
    theAppGoesToTheBackground();
    await vi.advanceTimersByTimeAsync(2 * betweenChecks);

    // Then
    expect(browser.asked).not.toHaveBeenCalled();
  });

  it("asks nothing while the app has been hidden since it started", async () => {
    // Given
    vi.useFakeTimers();
    const browser = browserRunningAWorker();
    theAppIs("hidden");
    new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator);
    await vi.advanceTimersByTimeAsync(0);

    // When
    await vi.advanceTimersByTimeAsync(2 * betweenChecks);

    // Then
    expect(browser.asked).not.toHaveBeenCalled();
  });

  it("keeps asking when a check fails", async () => {
    // Given
    vi.useFakeTimers();
    const browser = browserRunningAWorker();
    browser.theServerCannotBeReached();
    new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator);
    await vi.advanceTimersByTimeAsync(0);

    // When
    await vi.advanceTimersByTimeAsync(2 * betweenChecks);

    // Then
    expect(browser.asked).toHaveBeenCalledTimes(2);
  });

  it("announces nothing when time passes without a service worker", async () => {
    // Given
    vi.useFakeTimers();
    const update = new ServiceWorkerAppUpdate(vi.fn(), page, fakeNavigator);
    const announced = vi.fn();
    update.onNewVersion(announced);

    // When
    await vi.advanceTimersByTimeAsync(2 * betweenChecks);
    theAppGoesToTheBackground();
    theAppComesBackToTheForeground();
    await vi.advanceTimersByTimeAsync(0);

    // Then
    expect(announced).not.toHaveBeenCalled();
  });

  function theAppGoesToTheBackground() {
    theAppBecomes("hidden");
  }

  function theAppComesBackToTheForeground() {
    theAppBecomes("visible");
  }

  function theAppBecomes(visibility: DocumentVisibilityState) {
    theAppIs(visibility);
    page.dispatchEvent(new Event("visibilitychange"));
  }

  function theAppIs(visibility: DocumentVisibilityState) {
    page.visibilityState = visibility;
  }

  function browserRefusingToRegister() {
    const container = new EventTarget() as FakeContainer;
    container.controller = aWorker("activated");
    container.register = () => Promise.reject(new Error("no worker"));
    fakeNavigator.serviceWorker = container;
  }

  function browserRunningAWorker() {
    return aBrowser(aWorker("activated"));
  }

  function browserInstallingItsFirstWorker() {
    return aBrowser(null);
  }

  function aBrowser(controller: FakeWorker | null) {
    const container = new EventTarget() as FakeContainer;
    container.controller = controller;
    const registration = new EventTarget() as FakeRegistration;
    registration.installing = null;
    registration.waiting = null;
    registration.update = vi.fn().mockResolvedValue(undefined);
    container.register = () => Promise.resolve(registration);
    fakeNavigator.serviceWorker = container;

    return {
      asked: registration.update,

      theServerCannotBeReached() {
        registration.update.mockRejectedValue(new Error("offline"));
      },

      aVersionIsAlreadyWaiting() {
        registration.waiting = aWorker("installed");
      },

      theNewWorkerTakesControl() {
        container.dispatchEvent(new Event("controllerchange"));
      },

      async aNewerVersionFailsToInstall() {
        const worker = aWorker("installing");
        registration.installing = worker;
        registration.dispatchEvent(new Event("updatefound"));
        await Promise.resolve();
        worker.state = "redundant";
        registration.installing = null;
        worker.dispatchEvent(new Event("statechange"));
      },

      async aNewerVersionIsFound() {
        const worker = aWorker("installing");
        registration.installing = worker;
        registration.dispatchEvent(new Event("updatefound"));
        await Promise.resolve();
        worker.state = "installed";
        registration.installing = null;
        registration.waiting = worker;
        worker.dispatchEvent(new Event("statechange"));
        return worker;
      },
    };
  }

  type FakePage = EventTarget & { visibilityState: DocumentVisibilityState };

  type FakeWorker = EventTarget & {
    state: string;
    postMessage: Mock<(message: { type: string }) => void>;
  };

  type FakeRegistration = EventTarget & {
    installing: FakeWorker | null;
    waiting: FakeWorker | null;
    update: Mock<() => Promise<void>>;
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

  function settled(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 0));
  }
});
