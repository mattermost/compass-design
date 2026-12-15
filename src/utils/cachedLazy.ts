import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

type Loader = () => Promise<{ default: ComponentType }>;

const cache = new WeakMap<Loader, LazyExoticComponent<ComponentType>>();

/**
 * Returns one stable `lazy()` component per loader.
 *
 * Calling `lazy()` inside render (even through `useMemo`) breaks navigation:
 * when a transition suspends on the new component, React discards the
 * in-progress hook state, so every retry creates a fresh pending `lazy()` and
 * the route never commits. The URL changes but the old page stays on screen.
 */
export function cachedLazy(loader: Loader): LazyExoticComponent<ComponentType> {
  let component = cache.get(loader);
  if (!component) {
    component = lazy(loader);
    cache.set(loader, component);
  }
  return component;
}
