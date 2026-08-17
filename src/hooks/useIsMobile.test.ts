import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useIsMobile } from "./useIsMobile";
import { DESKTOP_BREAKPOINT } from "../constants";

function stubMatchMedia(initialMatches: boolean) {
  let listener: ((event: MediaQueryListEvent) => void) | null = null;

  const mql = {
    matches: initialMatches,
    addEventListener: vi.fn(
      (_event: string, handler: (event: MediaQueryListEvent) => void) => {
        listener = handler;
      }
    ),
    removeEventListener: vi.fn(),
  };

  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => mql)
  );

  return {
    change: (matches: boolean) => {
      mql.matches = matches;
      listener?.({ matches } as MediaQueryListEvent);
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useIsMobile", () => {
  it("est true si la fenetre est plus etroite que le breakpoint desktop", () => {
    stubMatchMedia(true);
    vi.stubGlobal("innerWidth", DESKTOP_BREAKPOINT - 1);

    const { result } = renderHook(() => useIsMobile());

    expect(result.current).toBe(true);
  });

  it("est false si la fenetre est aussi large que le breakpoint desktop", () => {
    stubMatchMedia(false);
    vi.stubGlobal("innerWidth", DESKTOP_BREAKPOINT);

    const { result } = renderHook(() => useIsMobile());

    expect(result.current).toBe(false);
  });

  it("se met a jour quand le media query change", () => {
    const mediaQuery = stubMatchMedia(false);
    vi.stubGlobal("innerWidth", DESKTOP_BREAKPOINT);

    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);

    act(() => mediaQuery.change(true));

    expect(result.current).toBe(true);
  });
});
