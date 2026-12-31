import {
  SiteButton,
  SiteButtonGroup,
  SiteChoiceGroup,
  SiteFabMenu,
  SiteIconButton,
  SiteMenuItem,
  SiteSplitButton,
  buttonGroupKinds,
  buttonGroupSelections,
  buttonShapes,
  buttonSizes,
  iconButtonSizes,
  fabMenuKinds,
  splitButtonKinds,
} from '../../../themeUi';
import { Example, Part, PartSub } from '../../components/PartsShown';
import { Preview } from '../../components/Preview';
import { useState } from 'react';
import { t } from '../../../i18n';

const { sizes, shapes } = t.parts.screens;
const say = t.parts.screens.actions;
const pairs = 'mo-grid mo-grid-2';
const eg = t.parts.screens.example;
const channelIcons = ['call', 'mail', 'forum'];
const modeIcons = ['light_mode', 'dark_mode'];
const wayIcons = ['call', 'mail', 'calendar_today'];

const ways = () =>
  say.ways.map((way) => (
    <SiteMenuItem key={way} href="">
      {way}
    </SiteMenuItem>
  ));
const fabItems = say.ways.map((way, i) => ({ icon: wayIcons[i], label: way, href: '' }));
const buttonStyles = ['filled', 'tonal', 'elevated', 'outlined', 'text'] as const;

function StyleChoice({ styles, form }: { styles: readonly (typeof buttonStyles)[number][]; form?: 'list' }) {
  const [value, setValue] = useState<string>(styles[0]);
  return (
    <SiteChoiceGroup
      label={say.style}
      form={form}
      value={value}
      onChange={setValue}
      choices={styles.map((kind) => ({
        value: kind,
        label: say.styles[kind],
        sample: (
          <SiteButton kind={kind} size="xsmall" tabIndex={-1}>
            {say.sample}
          </SiteButton>
        ),
      }))}
    />
  );
}

export default function ActionParts() {
  return (
    <>
      <Part name="ButtonGroup" m3="md.comp.button-group" use={say.buttonGroup}>
        <Preview>
          <div className="mo-stack">
            {buttonGroupKinds.map((kind) => (
              <div key={kind} className="mo-stack">
                <SiteButtonGroup kind={kind} label={say.group}>
                  {say.views.map((view, i) => (
                    <SiteButton key={view} selected={i === 1}>
                      {view}
                    </SiteButton>
                  ))}
                </SiteButtonGroup>
                <SiteButtonGroup kind={kind} label={say.channel}>
                  {say.channels.map((name, i) => (
                    <SiteIconButton key={name} kind="filled" icon={channelIcons[i]} label={name} title={name} selected={i === 0} />
                  ))}
                </SiteButtonGroup>
              </div>
            ))}
            {buttonGroupSelections.map((selection) => (
              <div key={selection} className="mo-stack" role="group" aria-label={say.selections[selection]}>
                {buttonGroupKinds.map((kind) => (
                  <SiteButtonGroup
                    key={kind}
                    kind={kind}
                    selection={selection}
                    defaultValue={selection === 'multiple' ? [say.views[0], say.views[2]] : [say.views[1]]}
                    label={say.selections[selection]}
                  >
                    {say.views.map((view) => (
                      <SiteButton key={view} kind="outlined" value={view}>
                        {view}
                      </SiteButton>
                    ))}
                  </SiteButtonGroup>
                ))}
              </div>
            ))}
            {iconButtonSizes.map((size) => (
              <div key={size} className="mo-stack" role="group" aria-label={sizes[size]}>
                <SiteButtonGroup kind="connected" label={say.mode}>
                  {say.modes.map((mode, i) => (
                    <SiteIconButton key={mode} kind="tonal" size={size} icon={modeIcons[i]} label={mode} title={mode} selected={i === 0} />
                  ))}
                </SiteButtonGroup>
                <SiteButtonGroup label={say.group}>
                  {say.views.map((view, i) => (
                    <SiteButton key={view} size={size} selected={i === 1}>
                      {view}
                    </SiteButton>
                  ))}
                </SiteButtonGroup>
              </div>
            ))}
            {buttonShapes.map((shape) => (
              <div key={shape} className="mo-stack" role="group" aria-label={shapes[shape]}>
                {buttonGroupKinds.map((kind) => (
                  <SiteButtonGroup key={kind} kind={kind} label={say.group}>
                    {say.views.map((view, i) => (
                      <SiteButton key={view} kind="outlined" shape={shape} selected={i === 0}>
                        {view}
                      </SiteButton>
                    ))}
                  </SiteButtonGroup>
                ))}
                <SiteButtonGroup kind="connected" label={say.channel}>
                  {say.channels.map((name, i) => (
                    <SiteIconButton
                      key={name}
                      kind="filled"
                      shape={shape}
                      icon={channelIcons[i]}
                      label={name}
                      title={name}
                      selected={i === 2}
                    />
                  ))}
                </SiteButtonGroup>
              </div>
            ))}
            <SiteButtonGroup label={say.book}>
              <SiteButton icon="calendar_today">{say.actions[0]}</SiteButton>
              <SiteButton kind="outlined" icon="call">
                {say.actions[1]}
              </SiteButton>
              <SiteButton kind="text">{say.actions[2]}</SiteButton>
            </SiteButtonGroup>
          </div>
        </Preview>
      </Part>
      <Part name="ChoiceGroup" m3="md.comp.button-group" use={say.choiceGroup}>
        <Preview>
          <div className="mo-stack">
            <StyleChoice styles={['filled', 'tonal', 'outlined']} />
            <StyleChoice styles={['filled', 'tonal', 'outlined']} form="list" />
            <PartSub name={say.narrow}>
              <div className="mo-grid mo-grid-2">
                <div data-choice-narrow>
                  <StyleChoice styles={buttonStyles} />
                </div>
              </div>
            </PartSub>
          </div>
        </Preview>
      </Part>
      <Part name="SplitButton" m3="md.comp.split-button" use={say.splitButton}>
        <Preview>
          <div className={pairs}>
            {splitButtonKinds.map((kind) => (
              <Example key={kind} label={say.kinds[kind]} flat>
                <SiteSplitButton kind={kind} label={say.kinds[kind]} menuLabel={say.more}>
                  {ways()}
                </SiteSplitButton>
              </Example>
            ))}
            <Example label={say.disabled} flat>
              <SiteSplitButton disabled label={say.disabled} menuLabel={say.more}>
                {ways()}
              </SiteSplitButton>
            </Example>
          </div>
        </Preview>
        <Preview wide>
          <div className={pairs}>
            {buttonSizes.map((size) => (
              <Example key={size} label={sizes[size]} flat>
                <SiteSplitButton kind="tonal" size={size} label={sizes[size]} menuLabel={say.more}>
                  {ways()}
                </SiteSplitButton>
              </Example>
            ))}
          </div>
        </Preview>
        <Preview>
          <Example label={say.book} room="below">
            <SiteSplitButton icon="calendar_today" label={say.book} menuLabel={say.more} open>
              {ways()}
            </SiteSplitButton>
          </Example>
        </Preview>
      </Part>
      <Part name="FabMenu" m3="md.comp.fab-menu" use={say.fabMenu}>
        <Preview>
          <div className={pairs}>
            {fabMenuKinds.map((kind) => (
              <Example key={kind} label={say.fabKinds[kind]} flat>
                <SiteFabMenu
                  kind={kind}
                  icon="forum"
                  label={say.contact}
                  closeLabel={say.close}
                  items={fabItems}
                  title={say.fabKinds[kind]}
                />
              </Example>
            ))}
            <Example label={eg(1)} flat>
              <SiteFabMenu fabKind="primary-container" icon="forum" label={say.contact} closeLabel={say.close} items={fabItems} />
            </Example>
            {(['medium', 'large'] as const).map((size) => (
              <Example key={size} label={`${eg(2)}, ${size}`} flat>
                <SiteFabMenu size={size} icon="forum" label={say.contact} closeLabel={say.close} items={fabItems} />
              </Example>
            ))}
          </div>
        </Preview>
        <Preview>
          <div className="mo-grid mo-grid-2">
            {fabMenuKinds.map((kind) => (
              <Example key={kind} label={say.fabKinds[kind]} room="above">
                <SiteFabMenu kind={kind} icon="forum" label={say.contact} closeLabel={say.close} items={fabItems} open />
              </Example>
            ))}
            <Example label={eg(3)} room="above">
              <SiteFabMenu size="large" icon="forum" label={say.contact} closeLabel={say.close} items={fabItems} open />
            </Example>
          </div>
        </Preview>
      </Part>
    </>
  );
}
