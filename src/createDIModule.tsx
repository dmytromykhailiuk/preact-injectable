/**
 * {@link createDIModule} — turn a list of providers into a `<Module>` component
 * that owns an `injectable` container and shares it with its subtree.
 *
 * @module
 */

import {
  type Container,
  type ProviderOption,
  createContainer,
} from "@dmytromykhailiuk/injectable";
import type { ComponentChildren, VNode } from "preact";
import { useContext, useEffect, useMemo } from "preact/hooks";
import { DIContext } from "./context";

/** Props accepted by a `Module` component. */
export interface ModuleProps {
  /** The subtree that can resolve the module's providers via `useInject`. */
  children?: ComponentChildren;
}

/**
 * Create a `Module` component bound to a fixed list of providers.
 *
 * On mount the returned component:
 * 1. reads the container of the nearest ancestor `Module` from context (if any);
 * 2. creates its own container as a **child** of that parent, so resolution is
 *    hierarchical — a lookup checks this module first, then walks up the chain;
 * 3. registers `providers` into the new container;
 * 4. provides the container to descendants through {@link DIContext};
 * 5. renders `children`.
 *
 * On unmount the container is destroyed (instances cleared, subscribers dropped,
 * detached from its parent).
 *
 * @example
 * ```tsx
 * const AppModule = createDIModule([
 *   Logger,
 *   { provide: API_URL, useValue: "https://api.example.com" },
 * ]);
 *
 * render(
 *   <AppModule>
 *     <App />
 *   </AppModule>,
 *   root,
 * );
 * ```
 */
export function createDIModule(
  providers: ProviderOption[]
): (props: ModuleProps) => VNode {
  function Module({ children }: ModuleProps): VNode {
    const parent = useContext(DIContext);

    // Create the container once per distinct parent. Registration happens here
    // so that `useInject` calls during the first render already resolve.
    const container = useMemo<Container>(() => {
      const created = createContainer(parent ?? undefined);
      created.register(...providers);
      return created;
    }, [parent]);

    // Tear the container down when this module leaves the tree.
    useEffect(() => () => container.destroy(), [container]);

    return (
      <DIContext.Provider value={container}>{children}</DIContext.Provider>
    );
  }

  Module.displayName = "Module";
  return Module;
}
