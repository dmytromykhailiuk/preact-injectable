/**
 * The single Preact context that carries the active {@link Container} down the
 * component tree.
 *
 * Every `<Module>` (produced by {@link createDIModule}) provides its own
 * container into this context, and reads the parent container out of it to nest
 * under. `useInject` reads the nearest container from the same context.
 *
 * There is intentionally **one** shared context object rather than one per
 * module: a single global `useInject` can only read from a single context, and
 * hierarchy is expressed through nested `injectable` containers, not nested
 * context objects.
 *
 * @module
 */

import type { Container } from "@dmytromykhailiuk/injectable";
import { createContext } from "preact";

/**
 * Holds the container provided by the nearest ancestor `<Module>`, or `null`
 * when the caller is outside of any module.
 */
export const DIContext = createContext<Container | null>(null);
