import { useEffect, useRef } from 'react';
import { SiteButton, SiteDialog, SiteTextField, siteDialogControl, siteDialogModalClass } from './themeUi';
import { t } from './i18n';

const say = t.parts.screens.containment;

export default function FullScreenDialogSample({ atBottom }: { atBottom?: boolean }) {
  const id = `mo-parts-full-screen-dialog${atBottom ? '-bottom' : ''}`;
  const dialog = useRef<HTMLDialogElement>(null);
  const controls = useRef<ReturnType<typeof siteDialogControl>>(undefined);
  useEffect(() => {
    if (dialog.current) controls.current = siteDialogControl(dialog.current);
  }, []);
  const cancel = (
    <SiteButton kind="text" data-dialog-close>
      {say.cancel}
    </SiteButton>
  );
  const save = (kind: 'filled' | 'text') => (
    <SiteButton kind={kind} data-dialog-close>
      {say.save}
    </SiteButton>
  );
  return (
    <>
      <SiteButton onClick={() => controls.current?.open()}>{atBottom ? say.openButtonsAtBottom : say.openFullScreen}</SiteButton>
      <dialog ref={dialog} className={siteDialogModalClass} aria-labelledby={id}>
        <SiteDialog
          kind="full-screen"
          closeLabel={say.close}
          headline={say.fullScreenHeading}
          headlineId={id}
          {...(atBottom
            ? {
                actions: (
                  <>
                    {cancel}
                    {save('filled')}
                  </>
                ),
              }
            : { dismiss: cancel, action: save('text') })}
        >
          <SiteTextField label={say.choices[0]} />
        </SiteDialog>
      </dialog>
    </>
  );
}
