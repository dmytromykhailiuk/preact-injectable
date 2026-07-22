import { createInjectionToken } from "@dmytromykhailiuk/injectable";

/** A plain class provider — resolved by identity. */
export class Logger {
  public readonly lines: string[] = [];
  log(message: string): void {
    this.lines.push(message);
  }
}

/** A second class, used to prove instances are distinct singletons. */
export class Counter {
  public value = 0;
  inc(): number {
    this.value += 1;
    return this.value;
  }
}

export interface AppConfig {
  apiUrl: string;
  retries: number;
}

/** A typed token — `useInject(CONFIG)` should infer `AppConfig`. */
export const CONFIG = createInjectionToken<AppConfig>("CONFIG");

/** A token registered as multi. */
export const HOOKS = createInjectionToken<string>("HOOKS");

/** A token that is never registered — used for `{ optional: true }` probes. */
export const MISSING = createInjectionToken<string>("MISSING");
