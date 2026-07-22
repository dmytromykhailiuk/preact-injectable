import { createInjectionToken, inject } from "@dmytromykhailiuk/injectable";
import { useState } from "preact/hooks";
import { createDIModule, useInject } from "../index";

/* ── services & tokens ─────────────────────────────────────────────── */

const API_URL = createInjectionToken<string>("API_URL");

class Logger {
  readonly lines: string[] = [];
  log(message: string): void {
    this.lines.push(message);
    console.log(`[log] ${message}`);
  }
}

class GreetingService {
  // A dependency declared where it is used — resolved from the container that
  // builds this service (see injectable's `inject()`).
  private logger = inject(Logger);
  private apiUrl = inject<string>(API_URL);

  greet(name: string): string {
    const message = `hello, ${name} (via ${this.apiUrl})`;
    this.logger.log(message);
    return message;
  }
}

/* ── modules ───────────────────────────────────────────────────────── */

// Root module: shared Logger + a production API url.
const AppModule = createDIModule([
  Logger,
  GreetingService,
  { provide: API_URL, useValue: "https://api.example.com" },
]);

// Nested feature module: overrides API_URL for its subtree only. GreetingService
// is re-registered here so it captures the overridden url.
const FeatureModule = createDIModule([
  GreetingService,
  { provide: API_URL, useValue: "http://localhost:3000" },
]);

/* ── components ────────────────────────────────────────────────────── */

function Greeter({ label }: { label: string }) {
  const greetings = useInject(GreetingService);
  const apiUrl = useInject(API_URL);
  const [output, setOutput] = useState<string>("");

  return (
    <section>
      <h2>{label}</h2>
      <p class="muted">
        resolved <code>API_URL</code> = <code>{apiUrl}</code>
      </p>
      <button type="button" onClick={() => setOutput(greetings.greet("world"))}>
        greet
      </button>
      {output && <pre>{output}</pre>}
    </section>
  );
}

export function App() {
  return (
    <AppModule>
      <main>
        <h1>preact-injectable · playground</h1>
        <p class="muted">
          Both greeters share one <code>Logger</code> from the root module, but the nested{" "}
          <code>FeatureModule</code> overrides <code>API_URL</code> — hierarchical DI through the
          component tree.
        </p>

        <Greeter label="Root module" />

        <FeatureModule>
          <Greeter label="Feature module (overrides API_URL)" />
        </FeatureModule>
      </main>
    </AppModule>
  );
}
