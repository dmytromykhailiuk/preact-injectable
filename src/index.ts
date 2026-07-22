/**
 * `@dmytromykhailiuk/preact-injectable` — a Preact binding for
 * `@dmytromykhailiuk/injectable`.
 *
 * Two things make up the surface: {@link createDIModule} (build a `<Module>`
 * that owns a DI container for its subtree) and {@link useInject} (resolve a
 * dependency from the nearest module). {@link DIContext} is exported for
 * advanced interop.
 *
 * @module
 */

export { DIContext } from "./context";
export { createDIModule, type ModuleProps } from "./createDIModule";
export { useInject } from "./useInject";

// Re-export the injectable types consumers touch at the Preact boundary, so a
// consumer never has to also import from the core package for typing providers,
// tokens, and options.
export type {
  Container,
  InjectionToken,
  InjectOptions,
  OptionalInjectOptions,
  Provider,
  ProviderClass,
  ProviderOption,
  Resolver,
} from "@dmytromykhailiuk/injectable";
