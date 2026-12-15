import { cloneElement, isValidElement } from 'react';
import type { ComponentType, ReactElement, ReactNode } from 'react';

export function scopedNode(id: string, node: ReactNode): ReactNode {
  if (isValidElement(node) && typeof node.type === 'string')
    return cloneElement(node as ReactElement<Record<string, unknown>>, { 'data-mo-app': id });
  if (node === null || node === undefined || node === false) return node;
  return (
    <div data-mo-app={id} style={{ display: 'contents' }}>
      {node}
    </div>
  );
}

export function scoped<P extends object>(id: string, Component: ComponentType<P>): ComponentType<P> {
  const Scoped: ComponentType<P> =
    typeof Component === 'function' && !Component.prototype?.isReactComponent
      ? (props: P) => scopedNode(id, (Component as (p: P) => ReactNode)(props))
      : (props: P) => scopedNode(id, <Component {...props} />);
  Scoped.displayName = `Scoped(${Component.displayName ?? Component.name ?? id})`;
  return Scoped;
}

const parts = new WeakMap<object, Map<string, ComponentType<any>>>();
export function scopedPart<P extends object>(id: string, Component: ComponentType<P>): ComponentType<P> {
  const byId = parts.get(Component) ?? new Map<string, ComponentType<any>>();
  parts.set(Component, byId);
  if (!byId.has(id)) byId.set(id, scoped(id, Component));
  return byId.get(id)!;
}
