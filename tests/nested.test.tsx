import { render } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import { createDIModule, useInject } from "../src";
import { CONFIG, HOOKS, Logger } from "./helpers";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("nested modules", () => {
  it("resolves a parent-only provider from a child module", () => {
    let logger: Logger | undefined;

    function Probe() {
      logger = useInject(Logger);
      return null;
    }

    const RootModule = createDIModule([Logger]);
    const ChildModule = createDIModule([]);

    render(
      <RootModule>
        <ChildModule>
          <Probe />
        </ChildModule>
      </RootModule>,
    );

    expect(logger).toBeInstanceOf(Logger); // inherited from the root
  });

  it("lets a child override a parent token (child wins)", () => {
    let apiUrl: string | undefined;

    function Probe() {
      apiUrl = useInject(CONFIG).apiUrl;
      return null;
    }

    const RootModule = createDIModule([
      { provide: CONFIG, useValue: { apiUrl: "https://prod.example.com", retries: 3 } },
    ]);
    const ChildModule = createDIModule([
      { provide: CONFIG, useValue: { apiUrl: "http://localhost:3000", retries: 0 } },
    ]);

    render(
      <RootModule>
        <ChildModule>
          <Probe />
        </ChildModule>
      </RootModule>,
    );

    expect(apiUrl).toBe("http://localhost:3000");
  });

  it("merges multi providers child-first across the boundary", () => {
    let hooks: unknown;

    function Probe() {
      hooks = useInject(HOOKS, { multi: true });
      return null;
    }

    const RootModule = createDIModule([{ provide: HOOKS, useValue: "root", multi: true }]);
    const ChildModule = createDIModule([{ provide: HOOKS, useValue: "child", multi: true }]);

    render(
      <RootModule>
        <ChildModule>
          <Probe />
        </ChildModule>
      </RootModule>,
    );

    expect(hooks).toEqual(["child", "root"]);
  });

  it("resolves from the parent explicitly with { skipSelf: true }", () => {
    let apiUrl: string | undefined;

    function Probe() {
      apiUrl = useInject(CONFIG, { skipSelf: true }).apiUrl;
      return null;
    }

    const RootModule = createDIModule([
      { provide: CONFIG, useValue: { apiUrl: "https://prod.example.com", retries: 3 } },
    ]);
    const ChildModule = createDIModule([
      { provide: CONFIG, useValue: { apiUrl: "http://localhost:3000", retries: 0 } },
    ]);

    render(
      <RootModule>
        <ChildModule>
          <Probe />
        </ChildModule>
      </RootModule>,
    );

    expect(apiUrl).toBe("https://prod.example.com"); // skipped the child, used the root
  });
});
