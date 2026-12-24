import { type ProviderOption, createContainer } from "@dmytromykhailiuk/injectable";
import { render } from "@testing-library/preact";
import { afterEach, describe, expect, expectTypeOf, it } from "vitest";
import { type Container, DIContext, createDIModule, useInject } from "../src";
import { type AppConfig, CONFIG, Counter, Logger, MISSING } from "./helpers";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("legacy container usage", () => {
  it("registers as a statement and resolves from the original variable", () => {
    const container: Container = createContainer();
    container.register(Logger);
    container.register({ provide: CONFIG, useValue: { apiUrl: "/api", retries: 1 } });

    const logger = container.get(Logger);
    const config = container.get(CONFIG);
    const missing = container.get(MISSING, { optional: true });

    expectTypeOf(logger).toEqualTypeOf<Logger>();
    expectTypeOf(config).toEqualTypeOf<AppConfig>();
    expectTypeOf(missing).toEqualTypeOf<string | undefined>();
    expect(logger).toBeInstanceOf(Logger);
    expect(container.get(Logger)).toBe(logger);
    expect(config).toEqual({ apiUrl: "/api", retries: 1 });
    expect(missing).toBeUndefined();
  });

  it("accepts keys on an inferred container that its type never saw registered", () => {
    const container = createContainer();
    container.register(Logger);

    const counter = container.get(Counter, { optional: true });
    const name = container.get<string>("NAME", { optional: true });

    expectTypeOf(counter).toEqualTypeOf<Counter | undefined>();
    expectTypeOf(name).toEqualTypeOf<string | undefined>();
    expect(container.get(Logger)).toBeInstanceOf(Logger);
    expect(counter).toBeUndefined();
    expect(name).toBeUndefined();
  });

  it("shares a manually built container through DIContext", () => {
    const container: Container = createContainer();
    container.register(Logger);

    let resolved: Logger | undefined;

    function Probe() {
      resolved = useInject(Logger);
      return null;
    }

    render(
      <DIContext.Provider value={container}>
        <Probe />
      </DIContext.Provider>,
    );

    expect(resolved).toBeInstanceOf(Logger);
    expect(resolved).toBe(container.get(Logger));
  });

  it("builds a module from a ProviderOption[] and keeps the useInject types", () => {
    const providers: ProviderOption[] = [
      Logger,
      { provide: CONFIG, useValue: { apiUrl: "/api", retries: 2 } },
      { provide: "NAME", useValue: "app" },
    ];
    const resolved: unknown[] = [];

    function Probe() {
      const logger = useInject(Logger);
      const config = useInject(CONFIG);
      const name = useInject<string>("NAME");
      const counter = useInject(Counter, { optional: true });
      const missing = useInject(MISSING, { optional: true });
      const unknownName = useInject<string>("UNKNOWN", { optional: true });

      expectTypeOf(logger).toEqualTypeOf<Logger>();
      expectTypeOf(config).toEqualTypeOf<AppConfig>();
      expectTypeOf(name).toEqualTypeOf<string>();
      expectTypeOf(counter).toEqualTypeOf<Counter | undefined>();
      expectTypeOf(missing).toEqualTypeOf<string | undefined>();
      expectTypeOf(unknownName).toEqualTypeOf<string | undefined>();

      resolved.push(logger, config, name, counter, missing, unknownName);
      return null;
    }

    const Module = createDIModule(providers);
    render(
      <Module>
        <Probe />
      </Module>,
    );

    expect(resolved).toEqual([
      expect.any(Logger),
      { apiUrl: "/api", retries: 2 },
      "app",
      undefined,
      undefined,
      undefined,
    ]);
  });
});
