import { render } from "@testing-library/preact";
import { useContext } from "preact/hooks";
import { afterEach, describe, expect, it } from "vitest";
import { type Container, DIContext, createDIModule, useInject } from "../src";
import { Counter } from "./helpers";

afterEach(() => {
  document.body.innerHTML = "";
});

/** Reads the raw container out of context so a test can inspect it. */
function useContainer(): Container {
  const container = useContext(DIContext);
  if (!container) throw new Error("no container in context");
  return container;
}

describe("module lifecycle", () => {
  it("destroys the container when the module unmounts", () => {
    let captured: Container | undefined;

    function Capture() {
      captured = useContainer();
      return null;
    }

    function Probe() {
      // Force the Counter singleton to be resolvable in this container.
      useInject(Counter);
      return null;
    }

    const Module = createDIModule([Counter]);
    const { unmount } = render(
      <Module>
        <Capture />
        <Probe />
      </Module>,
    );

    expect(captured).toBeDefined();
    expect(captured?.has(Counter)).toBe(true); // live before unmount

    unmount();

    expect(captured?.has(Counter)).toBe(false); // destroy() cleared the cache
  });

  it("gives a remounted module a fresh container", () => {
    const seen: Counter[] = [];

    function Probe() {
      const counter = useInject(Counter);
      counter.inc();
      seen.push(counter);
      return null;
    }

    const Module = createDIModule([Counter]);

    const first = render(
      <Module>
        <Probe />
      </Module>,
    );
    first.unmount();

    render(
      <Module>
        <Probe />
      </Module>,
    );

    expect(seen).toHaveLength(2);
    expect(seen[0]).not.toBe(seen[1]); // a new container -> a new Counter
  });
});
