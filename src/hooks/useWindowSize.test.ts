import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import useWindowSize from "./useWindowSize";

describe("useWindowSize", () => {
  it("retourne la hauteur de fenetre courante", () => {
    const { result } = renderHook(() => useWindowSize());

    expect(result.current.windowHeight).toBe(window.innerHeight);
  });

  it("se met a jour sur redimensionnement de la fenetre", () => {
    const { result } = renderHook(() => useWindowSize());

    act(() => {
      Object.defineProperty(window, "innerHeight", {
        configurable: true,
        value: 480,
      });
      window.dispatchEvent(new Event("resize"));
    });

    expect(result.current.windowHeight).toBe(480);
  });
});
