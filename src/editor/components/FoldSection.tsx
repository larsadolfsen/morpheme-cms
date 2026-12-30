import { type Ref, type ReactNode, useId } from 'react';
import { SiteList, SiteListItem, SiteDivider } from '../../themeUi';

export function FoldSection({
  ref,
  bodyRef,
  title,
  open,
  onToggle,
  fixed,
  children,
}: {
  ref?: Ref<HTMLElement>;
  bodyRef?: Ref<HTMLDivElement>;
  title: string;
  open: boolean;
  onToggle: () => void;
  fixed?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section ref={ref} aria-labelledby={`${id}-title`} data-fold-section="" className="mo-editor-fold-section">
      {fixed ? (
        <>
          <h2 id={`${id}-title`} className="mo-typescale-title-large mo-editor-fold-title">
            {title}
          </h2>
          <div ref={bodyRef} className="mo-editor-rhythm-300 mo-editor-section-body">
            {children}
          </div>
        </>
      ) : (
        <SiteList expand kind="standard" aria-label={title}>
          <SiteListItem
            expand
            expandOpen={open}
            expandToggle={{ label: title, onToggle, row: true }}
            headline={<span id={`${id}-title`}>{title}</span>}
          >
            <div ref={bodyRef} className="mo-editor-rhythm-300 mo-editor-section-body">
              {children}
            </div>
          </SiteListItem>
        </SiteList>
      )}
      <SiteDivider />
    </section>
  );
}
