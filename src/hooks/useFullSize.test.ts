import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { createRef } from "react";
import useFullSize from "./useFullSize";

/**
 * jsdom n'implemente pas l'API Fullscreen : on pose ses points d'entree a la
 * main pour piloter `document.fullscreenElement` et observer les appels.
 */
function stubFullscreenApi() {
  let fullscreenElement: Element | null = null;

  const requestFullscreen = vi.fn(function (this: Element) {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    fullscreenElement = this;
    document.dispatchEvent(new Event("fullscreenchange"));
  });

  const exitFullscreen = vi.fn(() => {
    fullscreenElement = null;
    document.dispatchEvent(new Event("fullscreenchange"));
  });

  Object.defineProperty(document, "fullscreenElement", {
    configurable: true,
    get: () => fullscreenElement,
  });
  Object.defineProperty(document, "exitFullscreen", {
    configurable: true,
    value: exitFullscreen,
  });
  HTMLElement.prototype.requestFullscreen = requestFullscreen as never;

  return { requestFullscreen, exitFullscreen };
}

function refWithElement() {
  const panoRef = createRef<HTMLDivElement>();
  Object.defineProperty(panoRef, "current", {
    value: document.createElement("div"),
    writable: true,
  });
  return panoRef;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useFullSize", () => {
  it("reflete l'etat plein ecran reel, pas un etat local optimiste", () => {
    const { requestFullscreen, exitFullscreen } = stubFullscreenApi();
    const panoRef = refWithElement();

    const { result } = renderHook(() => useFullSize({ panoRef }));
    expect(result.current.isFullscreen).toBe(false);

    act(() => result.current.toggleFullSize());
    expect(requestFullscreen).toHaveBeenCalledTimes(1);
    expect(result.current.isFullscreen).toBe(true);

    act(() => result.current.toggleFullSize());
    expect(exitFullscreen).toHaveBeenCalledTimes(1);
    expect(result.current.isFullscreen).toBe(false);
  });

  it("se met a jour quand le plein ecran est quitte par un autre moyen (touche Echap)", () => {
    stubFullscreenApi();
    const panoRef = refWithElement();

    const { result } = renderHook(() => useFullSize({ panoRef }));

    act(() => result.current.fullSizeAction());
    expect(result.current.isFullscreen).toBe(true);

    act(() => {
      Object.defineProperty(document, "fullscreenElement", {
        configurable: true,
        get: () => null,
      });
      document.dispatchEvent(new Event("fullscreenchange"));
    });

    expect(result.current.isFullscreen).toBe(false);
  });

  it("ne fait rien si la ref n'est pas encore montee", () => {
    const { requestFullscreen } = stubFullscreenApi();
    const panoRef = createRef<HTMLDivElement>();

    const { result } = renderHook(() => useFullSize({ panoRef }));
    act(() => result.current.fullSizeAction());

    expect(requestFullscreen).not.toHaveBeenCalled();
  });
});
