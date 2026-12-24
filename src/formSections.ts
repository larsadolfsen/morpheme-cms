import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { NavigationItem } from './editor/components/NavigationItem';
import { sectionInView, spyLine } from '../lib/section-in-view.mjs';
import { onlyFirst, withOpen } from '../lib/fold-open.mjs';

const scrolling = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

export function useFormSections<S extends string>(sections: NavigationItem[], start: S[], single = false) {
  const [section, setSection] = useState<S>(start[0]);
  const boxes = useRef<Partial<Record<S, HTMLElement | null>>>({});
  const order = useRef<S[]>([]);
  order.current = sections.map((s) => s.id as S);
  const steering = useRef(0);
  const spy = useRef(() => {});
  const steer = (id: S) => {
    setSection(id);
    steering.current = performance.now() + 1500;
    addEventListener('scrollend', () => (steering.current = 0), { once: true });
  };
  const [open, setOpen] = useState<ReadonlySet<S>>(() => new Set(single ? start.slice(0, 1) : start));
  const opened = (was: ReadonlySet<S>, id: S) => withOpen(was, id, single);
  const unfold = (id: S) => setOpen((was) => opened(was, id));
  useEffect(() => {
    if (single) setOpen((was) => onlyFirst(was, order.current));
  }, [single]);
  const toggle = (id: S) => {
    const opening = !open.has(id);
    setOpen((was) => {
      if (opening) return opened(was, id);
      const next = new Set(was);
      next.delete(id);
      return next;
    });
    if (opening) setSection(id);
    else requestAnimationFrame(() => spy.current());
    if (opening && single)
      requestAnimationFrame(() => {
        const box = boxes.current[id];
        if (box && box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start', behavior: scrolling() });
      });
  };
  useEffect(() => {
    let frame = 0;
    spy.current = () => {
      frame = 0;
      if (performance.now() < steering.current) return;
      const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 8;
      const tops: Record<string, number | undefined> = {};
      for (const id of order.current) tops[id] = boxes.current[id]?.getBoundingClientRect().top;
      const here = sectionInView(order.current, tops, spyLine(innerHeight, atBottom));
      if (here) setSection(here as S);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(spy.current);
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => {
      removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  const goTo = (id: S, box?: HTMLElement | null) => {
    if (!open.has(id)) flushSync(() => unfold(id));
    steer(id);
    requestAnimationFrame(() => {
      const folds = order.current.flatMap((s) => boxes.current[s]?.querySelector('.mo-list__item-expand-body')?.getAnimations() ?? []);
      void Promise.allSettled(folds.map((a) => a.finished)).then(() => {
        steer(id);
        (box ?? boxes.current[id])?.scrollIntoView({ block: 'start', behavior: scrolling() });
      });
    });
  };
  return {
    section,
    steer,
    unfold,
    goTo,
    pick: (id: string) => goTo(id as S),
    sectionProps: (id: S) => ({
      ref: (el: HTMLElement | null) => void (boxes.current[id] = el),
      title: sections.find((s) => s.id === id)!.label,
      open: open.has(id),
      onToggle: () => toggle(id),
    }),
  };
}
