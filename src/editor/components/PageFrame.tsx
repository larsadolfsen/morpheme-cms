import { useRef, useState, useEffect, type ReactNode } from 'react';

export function PageFrame({
  html,
  width,
  title,
  part,
  hidden,
  onReady,
  children,
}: {
  html: string;
  width: number;
  title: string;
  part?: string;
  hidden?: boolean;
  onReady?: (frame: HTMLIFrameElement) => void;
  children?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [cut, setCut] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new ResizeObserver(([{ contentRect: now }]) => {
      if (now.width) setSize({ width: now.width, height: now.height });
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const scale = size.width ? Math.min(1, size.width / width) : 1;
  const measure = (frame: HTMLIFrameElement) => {
    if (onReady) return onReady(frame);
    const doc = frame.contentDocument;
    if (!doc) return;
    doc.documentElement.inert = true;
    if (!part) return void import('./startBlocks').then(({ startBlocks }) => startBlocks(doc.body));
    const el = doc.querySelector(part);
    if (!el) return;
    doc.documentElement.style.overflow = 'hidden';
    const r = el.getBoundingClientRect();
    setCut({ top: r.top, height: r.height });
  };
  const height = part ? (cut ? cut.top + cut.height : width) : size.height / scale;
  return (
    <div
      ref={box}
      hidden={hidden}
      className="mo-editor-block-preview-frame"
      style={part ? { height: (cut?.height ?? 0) * scale } : undefined}
    >
      {size.width > 0 && (
        <iframe
          title={title}
          srcDoc={html}
          sandbox={onReady ? 'allow-same-origin allow-scripts' : 'allow-same-origin'}
          tabIndex={onReady ? undefined : -1}
          className="mo-editor-block-preview-iframe"
          style={{ width, height, top: -(cut?.top ?? 0) * scale, transform: `translateX(-50%) scale(${scale})` }}
          onLoad={(e) => measure(e.currentTarget)}
        />
      )}
      {children}
    </div>
  );
}
