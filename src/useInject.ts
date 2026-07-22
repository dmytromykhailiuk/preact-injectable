/**
 * {@link useInject} — resolve a dependency from the nearest `<Module>`'s
 * container, with the exact call signature of `container.get`.
 *
 * @module
 */

import type { Resolver } from "@dmytromykhailiuk/injectable";
import { useContext } from "preact/hooks";
import { DIContext } from "./context";

/**
 * Resolve a provider from the container of the nearest ancestor `<Module>`.
 *
 * The type is `Resolver`, i.e. **identical to `container.get`** — an injection
 * token infers its own value type, a class returns its instance, a `[Class]`
 * tuple returns an array, and `{ optional: true }` widens the result to
 * `T | undefined`.
 *
 * @throws If called outside of any `<Module>` (no container in context).
 *
 * @example
 * ```tsx
 * function Greeting() {
 *   const logger = useInject(Logger);          // -> Logger
 *   const apiUrl = useInject(API_URL);          // -> string (inferred from token)
 *   const plugins = useInject([Plugin]);        // -> Plugin[]
 *   const maybe = useInject(Analytics, { optional: true }); // -> Analytics | undefined
 *   // ...
 * }
 * ```
 */
export const useInject: Resolver = ((provider: unknown, options?: unknown) => {
  const container = useContext(DIContext);
  if (!container) {
    throw new Error(
      "useInject must be used within a <Module>. " +
        "Did you forget to wrap your tree in a component from createDIModule()?",
    );
  }
  return (container.get as (p: unknown, o?: unknown) => unknown)(provider, options);
}) as Resolver;
