import {
  createContainer,
  createInjectionToken,
  inject,
  provideExisting,
  provideFactory,
  provideValue,
} from "@dmytromykhailiuk/injectable";
import { render } from "@testing-library/preact";
import { afterEach, describe, expect, expectTypeOf, it } from "vitest";
import { DIContext, createDIModule, useInject } from "../src";
import { type AppConfig, CONFIG, Logger } from "./helpers";

const LOGGER_ALIAS = createInjectionToken<Logger>("LOGGER_ALIAS");

afterEach(() => {
  document.body.innerHTML = "";
});

describe("typed container and provide helpers", () => {
  it("shares a typed container through DIContext", () => {
    const container = createContainer().register(Logger);

    let resolved: Logger | undefined;

    function Probe() {
      const logger = useInject(Logger);
      expectTypeOf(logger).toEqualTypeOf<Logger>();
      resolved = logger;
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

  it("builds a module from provideValue, provideFactory and provideExisting", () => {
    let resolvedConfig: AppConfig | undefined;
    let resolvedName: string | undefined;
    let resolvedLogger: Logger | undefined;
    let resolvedAlias: Logger | undefined;

    function Probe() {
      const config = useInject(CONFIG);
      const name = useInject<string>("NAME");
      const logger = useInject(Logger);
      const alias = useInject(LOGGER_ALIAS);

      expectTypeOf(config).toEqualTypeOf<AppConfig>();
      expectTypeOf(name).toEqualTypeOf<string>();
      expectTypeOf(logger).toEqualTypeOf<Logger>();
      expectTypeOf(alias).toEqualTypeOf<Logger>();

      resolvedConfig = config;
      resolvedName = name;
      resolvedLogger = logger;
      resolvedAlias = alias;
      return null;
    }

    const Module = createDIModule([
      Logger,
      provideValue(CONFIG, { apiUrl: "/api", retries: 3 }),
      provideFactory("NAME", () => `app:${inject(CONFIG).apiUrl}`),
      provideExisting(LOGGER_ALIAS, Logger),
    ]);
    render(
      <Module>
        <Probe />
      </Module>,
    );

    expect(resolvedConfig).toEqual({ apiUrl: "/api", retries: 3 });
    expect(resolvedName).toBe("app:/api");
    expect(resolvedLogger).toBeInstanceOf(Logger);
    expect(resolvedAlias).toBe(resolvedLogger);
  });
});
