import { render } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import { createDIModule, useInject } from "../src";
import { type AppConfig, CONFIG, Counter, HOOKS, Logger, MISSING } from "./helpers";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("Module + useInject", () => {
  it("renders children", () => {
    const Module = createDIModule([]);
    const { getByText } = render(
      <Module>
        <span>hello</span>
      </Module>,
    );
    expect(getByText("hello")).toBeTruthy();
  });

  it("resolves a class provider as a singleton", () => {
    let a: Logger | undefined;
    let b: Logger | undefined;

    function Probe() {
      a = useInject(Logger);
      b = useInject(Logger);
      return null;
    }

    const Module = createDIModule([Logger]);
    render(
      <Module>
        <Probe />
      </Module>,
    );

    expect(a).toBeInstanceOf(Logger);
    expect(a).toBe(b); // same instance every time
  });

  it("resolves a value token with the type inferred from the token", () => {
    let cfg: AppConfig | undefined;

    function Probe() {
      cfg = useInject(CONFIG); // no explicit generic — inferred as AppConfig
      return null;
    }

    const Module = createDIModule([
      { provide: CONFIG, useValue: { apiUrl: "https://api.example.com", retries: 3 } },
    ]);
    render(
      <Module>
        <Probe />
      </Module>,
    );

    expect(cfg).toEqual({ apiUrl: "https://api.example.com", retries: 3 });
    expect(cfg?.retries).toBe(3);
  });

  it("returns undefined for an unregistered token with { optional: true }", () => {
    let result: string | undefined = "sentinel";

    function Probe() {
      result = useInject(MISSING, { optional: true });
      return null;
    }

    const Module = createDIModule([]);
    render(
      <Module>
        <Probe />
      </Module>,
    );

    expect(result).toBeUndefined();
  });

  it("collects multi providers into an array", () => {
    // The token multi form resolves to an array at runtime; injectable's
    // Resolver types it as the scalar T, so capture it as unknown.
    let hooks: unknown;

    function Probe() {
      hooks = useInject(HOOKS, { multi: true });
      return null;
    }

    const Module = createDIModule([
      { provide: HOOKS, useValue: "before", multi: true },
      { provide: HOOKS, useValue: "after", multi: true },
    ]);
    render(
      <Module>
        <Probe />
      </Module>,
    );

    expect(hooks).toEqual(["before", "after"]);
  });

  it("keeps sibling modules isolated", () => {
    const counters: Counter[] = [];

    function Probe() {
      counters.push(useInject(Counter));
      return null;
    }

    const Module = createDIModule([Counter]);
    render(
      <div>
        <Module>
          <Probe />
        </Module>
        <Module>
          <Probe />
        </Module>
      </div>,
    );

    expect(counters).toHaveLength(2);
    expect(counters[0]).not.toBe(counters[1]); // each module owns its own container
  });
});
