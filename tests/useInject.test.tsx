import { render } from "@testing-library/preact";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useInject } from "../src";
import { Logger } from "./helpers";

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("useInject guard", () => {
  it("throws when used outside of any <Module>", () => {
    function Orphan() {
      useInject(Logger);
      return null;
    }

    // Preact logs the thrown error; silence it for a clean test run.
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => render(<Orphan />)).toThrowError(/must be used within a <Module>/);

    spy.mockRestore();
  });
});
