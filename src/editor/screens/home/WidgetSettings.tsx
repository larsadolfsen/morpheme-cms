import { useEffect, useId, useRef, useState } from 'react';
import { siteText, t } from '../../../i18n';
import type { Env } from '../../shell/App';
import type { RepoFile } from '../../data/save/github';
import type { Placement } from '../../data/dashboard/dashboard.mjs';
import { changedOf, valuesOf } from '../../data/dashboard/widgetValues.mjs';
import PartFields from '../../../PartFields';
import PartFormProviders from '../../../PartFormProviders';
import { useWrongField } from '../../blocks/fields/wrongField';
import type { FieldContext } from '../../blocks/fields/context';
import { clean, problemAt } from '../../data/save/check';
import type { Part } from '../../../schema';
import type { WidgetDefinition } from '../../data/dashboard/widgets';
import { BottomSheet } from '../../components/BottomSheet';
import { SheetActions } from '../../components/SheetActions';
import { SheetBody } from '../../components/SheetBody';
import { SheetTitle } from '../../components/SheetTitle';
import { atLeastNow } from '../../components/atLeastNow';
import Button from '@theme/ui/Button';
import { usePane } from '../../../PaneHost';
import { siteSheetLeft } from '../../../themeUi';

export function WidgetSettings({
  placement,
  definition,
  env,
  files = [],
  onSave,
  onClose,
}: {
  placement: Placement;
  definition: WidgetDefinition;
  env: Env;
  files?: RepoFile[];
  onSave: (settings: Record<string, unknown>) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [inPane] = useState(() => atLeastNow('medium'));
  const opener = useRef<HTMLElement | null>(document.activeElement instanceof HTMLElement ? document.activeElement : null);
  const headingId = useId();
  useEffect(() => {
    const el = dialog.current;
    if (!inPane && el && !el.open) el.showModal();
  }, []);
  const closeIt = async () => {
    if (inPane) {
      await pane.close();
      onClose();
    } else dialog.current?.close();
  };

  const settings = definition.settings!;
  const { fields, values: defaults } = settings;
  const label = placement.widget.startsWith('cms:') ? definition.label : siteText(definition.label);
  const title = t.dashboard.settingsOf(label);
  const part: Part = { id: placement.widget, label, icon: definition.icon, fields, defaults };
  const [values, setValues] = useState(() => valuesOf(defaults, placement.settings));
  const wrongField = useWrongField((text) => env.notify({ text, error: true }));
  const context: FieldContext = { relations: env.relations, lists: env.lists, testimonials: env.testimonials, site: env.site };
  const form = { base: { path: '', oid: '', text: '{}' }, values, setValues, context, wrongField };

  const save = () => {
    if (wrongField.stop(problemAt(fields, values))) return;
    onSave(changedOf(defaults, clean(fields, values)));
    void closeIt();
  };

  const fieldsOf = (
    <PartFormProviders form={form}>
      <PartFields part={part} files={files} env={env} form={form} />
    </PartFormProviders>
  );
  const pane = usePane(
    inPane
      ? {
          headline: title,
          headlineId: headingId,
          beforeClose: async () => {
            await closeIt();
            return false;
          },
          opener: opener.current,
          onBack: () => void closeIt(),
          backLabel: t.common.back,
          actions: (
            <>
              <Button onClick={save}>{t.common.save}</Button>
              <Button kind="outlined" onClick={() => void closeIt()}>
                {t.common.cancel}
              </Button>
            </>
          ),
          children: <div className="mo-editor-stack-250">{fieldsOf}</div>,
        }
      : null,
  );

  return (
    <>
      <BottomSheet
        ref={dialog}
        aria-label={title}
        onClose={() => dialog.current && void siteSheetLeft(dialog.current).then(onClose)}
        onClick={(e) => e.target === dialog.current && void closeIt()}
      >
        {!inPane && (
          <>
            <SheetTitle title={title} onClose={() => void closeIt()} />
            <SheetBody>{fieldsOf}</SheetBody>
            <SheetActions onCancel={() => void closeIt()} onDone={save} done={t.common.save} />
          </>
        )}
      </BottomSheet>
      {pane.portal}
    </>
  );
}
