import { useState } from 'react';
import Screen from './Screen';
import { SiteCard, SiteChip } from './themeUi';
import { Button, ListItem, segmentedListClass } from './ui';
import { materialIcon } from './icon';
import { editionPhotos, runningEdition } from './bundledNotes';
import { t } from './i18n';

const say = t.parts.screens.startSketch;
const back = { href: '#developer/parts', label: t.common.parts.editorParts };
const variants = ['tonal', 'neutral'] as const;
type Variant = (typeof variants)[number];

const none = () => undefined;
const photo = runningEdition?.image ?? Object.values(editionPhotos)[0];

export default function StartSketch() {
  const [variant, setVariant] = useState<Variant>('tonal');
  const tone = (role: string) => (variant === 'tonal' ? role : undefined);
  return (
    <Screen title={say.title} back={back}>
      <div className="mo-editor-sketch">
        <p>{say.intro}</p>
        <div className="mo-editor-sketch-variants" role="group" aria-label={say.variants}>
          {variants.map((v) => (
            <SiteChip key={v} kind="filter" selected={variant === v} label={say.variant[v]} onClick={() => setVariant(v)} />
          ))}
        </div>
        <p>{say.variantHint[variant]}</p>
        <div className="mo-editor-widgets-sketch" role="group" aria-label={say.groupLabel}>
          <SiteCard
            kind="filled"
            as="section"
            className="mo-editor-widget-sketch mo-is-full"
            data-tone={tone('primary')}
            media={photo ? <img src={photo} alt="" /> : undefined}
            headline={say.releaseTitle}
            headingLevel={2}
            subhead={say.releasePlace}
            supporting={say.releaseCount}
            actions={
              <>
                <Button kind="filled" onClick={none}>
                  {say.readMore}
                </Button>
                <Button kind="text" onClick={none}>
                  {say.close}
                </Button>
              </>
            }
          />
          <SiteCard kind="filled" as="section" className="mo-editor-widget-sketch mo-is-small" aria-label={say.statusLabel}>
            <p className="mo-type-label-large">{say.statusLabel}</p>
            <div>
              <p className="mo-type-display-small">{say.statusValue}</p>
              <p className="mo-type-body-medium">{say.statusLine}</p>
              <p className="mo-type-body-medium">{say.statusVersion}</p>
            </div>
          </SiteCard>
          <SiteCard
            kind="filled"
            as="section"
            className="mo-editor-widget-sketch mo-is-small"
            data-tone={tone('tertiary')}
            aria-label={say.blogLabel}
          >
            <p className="mo-type-label-large">{say.blogLabel}</p>
            <div>
              <p className="mo-type-display-small">{say.blogValue}</p>
              <p className="mo-type-body-medium">{say.blogLine}</p>
            </div>
            <Button kind="filled" icon={materialIcon('edit')} onClick={none}>
              {say.writePost}
            </Button>
          </SiteCard>
          <SiteCard kind="filled" as="section" className="mo-editor-widget-sketch mo-is-full" aria-label={say.continueTitle}>
            <h2 className="mo-type-title-medium">{say.continueTitle}</h2>
            <ul className={segmentedListClass}>
              {say.rows.map((row, i) => (
                <ListItem
                  key={row.headline}
                  href="#developer/parts/start-sketch"
                  icon={materialIcon(i === 2 ? 'newspaper' : 'description')}
                  headline={row.headline}
                  supporting={row.supporting}
                  truncate
                />
              ))}
            </ul>
          </SiteCard>
        </div>
      </div>
    </Screen>
  );
}
