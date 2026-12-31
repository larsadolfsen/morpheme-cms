import {
  SiteButton,
  SiteDivider,
  SiteRadioButton,
  SiteRadioGroup,
  SiteSettingRow,
  SiteSideSheet,
  SiteSlider,
  SiteSwitch,
} from '../../../themeUi';
import { Example, Part } from '../../components/PartsShown';
import { Preview } from '../../components/Preview';
import { SheetBody } from '../../components/SheetBody';
import { SupportingText } from '../../../ui';
import { t } from '../../../i18n';

const say = t.parts.screens.selection;
const dividerKinds = ['full-width', 'inset', 'middle-inset'] as const;
const sliderSizes = ['xsmall', 'small', 'medium', 'large', 'xlarge'] as const;

export default function SelectionParts() {
  const grid = 'mo-grid mo-grid-2';
  const sheet = (kind: 'standard' | 'modal', back = false) => (
    <SiteSideSheet
      kind={kind}
      headline={say.heading}
      closeLabel={say.close}
      backLabel={back ? say.back : undefined}
      onBack={back ? () => {} : undefined}
      actions={
        <>
          <SiteButton>{say.apply}</SiteButton>
          <SiteButton kind="outlined">{say.cancel}</SiteButton>
        </>
      }
    >
      <p>{say.text}</p>
    </SiteSideSheet>
  );
  return (
    <>
      <Part name="Switch" m3="md.comp.switch" use={say.switch}>
        <Preview>
          <div className={grid}>
            <Example label={t.parts.screens.example(1)}>
              <SiteSwitch label={say.switchLabel} />
            </Example>
            <Example label={t.parts.screens.example(2)}>
              <SiteSwitch label={say.switchLabel} checked />
            </Example>
            <Example label={t.parts.screens.example(3)}>
              <SiteSwitch label={say.switchLabel} supporting={say.switchSupporting} icons="both" />
            </Example>
            <Example label={t.parts.screens.example(4)}>
              <SiteSwitch label={say.switchLabel} supporting={say.switchSupporting} icons="both" checked />
            </Example>
            <Example label={t.parts.screens.example(5)}>
              <SiteSwitch label={say.switchLabel} icons="selected" checked />
            </Example>
            <Example label={t.parts.screens.example(6)}>
              <SiteSwitch label={say.switchLabel} checked disabled />
            </Example>
          </div>
        </Preview>
      </Part>
      <Part name="SettingRow" m3="md.comp.list" use={say.settingRow}>
        <Preview>
          <div className={grid}>
            <SiteSettingRow label={say.switchLabel} supporting={say.switchSupporting}>
              <SiteButton kind="text">{say.choices[0]}</SiteButton>
            </SiteSettingRow>
            <SiteSettingRow label={say.switchLabel}>
              <SiteButton kind="text" disabled>
                {say.choices[1]}
              </SiteButton>
            </SiteSettingRow>
          </div>
        </Preview>
      </Part>
      <Part name="RadioButton" m3="md.comp.radio-button" use={say.radioButton}>
        <Preview>
          <div className={grid}>
            <SiteRadioGroup label={say.groupLabel}>
              {say.choices.map((c, i) => (
                <SiteRadioButton
                  key={c}
                  name="parts-selection-time"
                  value={c}
                  label={c}
                  supporting={i === 0 ? say.choiceSupporting : undefined}
                  checked={i === 0}
                />
              ))}
            </SiteRadioGroup>
            <SiteRadioGroup label={say.groupLabel}>
              {say.choices.map((c, i) => (
                <SiteRadioButton key={c} name="parts-selection-disabled" value={c} label={c} checked={i === 1} disabled />
              ))}
            </SiteRadioGroup>
          </div>
        </Preview>
      </Part>
      <Part name="Slider" m3="md.comp.slider" use={say.slider}>
        <Preview>
          <div className={grid}>
            <Example label={t.parts.screens.example(1)}>
              <SiteSlider label={say.volume} value={40} valueLabel />
            </Example>
            <Example label={t.parts.screens.example(2)}>
              <SiteSlider label={say.count} max={10} value={6} stops valueLabel="always" />
            </Example>
            <Example label={t.parts.screens.example(3)}>
              <SiteSlider label={say.price} max={1000} step={50} range={[200, 700]} handleLabels={say.handles} valueLabel="always" />
            </Example>
            <Example label={t.parts.screens.example(4)}>
              <SiteSlider label={say.volume} value={40} disabled />
            </Example>
            <Example label={t.parts.screens.example(5)}>
              <SiteSlider label={say.balance} min={-50} max={50} value={20} centered valueLabel />
            </Example>
            <Example label={t.parts.screens.example(6)}>
              <SiteSlider label={say.balance} min={-50} max={50} step={10} value={-30} centered stops valueLabel="always" />
            </Example>
          </div>
        </Preview>
        <Preview>
          <div className={grid}>
            {sliderSizes.map((size) => (
              <SiteSlider key={size} label={say.sliderSizes[size]} size={size} value={60} />
            ))}
            {(['medium', 'large', 'xlarge'] as const).map((size) => (
              <SiteSlider key={size} label={`${say.brightness}: ${say.sliderSizes[size]}`} size={size} value={60} icon="light_mode" />
            ))}
            <Example label={t.parts.screens.example(1)}>
              <SiteSlider label={`${say.brightness}: ${say.sliderSizes.large}`} size="large" value={4} icon="light_mode" />
            </Example>
          </div>
        </Preview>
        <Preview>
          <div className="mo-row mo-row-wrap mo-row-between" role="group" aria-label={say.verticalSliders}>
            <SiteSlider label={say.volume} orientation="vertical" value={40} valueLabel />
            <SiteSlider label={say.count} orientation="vertical" max={10} value={6} stops />
            <SiteSlider label={say.price} orientation="vertical" max={1000} step={50} range={[200, 700]} handleLabels={say.handles} />
            <SiteSlider label={say.brightness} orientation="vertical" size="medium" value={70} icon="light_mode" />
          </div>
        </Preview>
      </Part>
      <Part name="Divider" m3="md.comp.divider" use={say.divider}>
        <Preview>
          <div className="mo-stack">
            {dividerKinds.map((k) => (
              <Example key={k} shown label={say.kinds[k]}>
                <SiteDivider kind={k} />
              </Example>
            ))}
            {(['vertical', 'middle-inset'] as const).map((k) => (
              <Example key={`vertical-${k}`} shown label={k === 'vertical' ? say.kinds.vertical : `${say.kinds.vertical}: ${say.kinds[k]}`}>
                <div className="mo-row">
                  <SiteButton kind="text" size="medium">
                    {say.cancel}
                  </SiteButton>
                  <SiteDivider vertical kind={k === 'vertical' ? undefined : k} />
                  <SiteButton kind="text" size="medium">
                    {say.apply}
                  </SiteButton>
                </div>
              </Example>
            ))}
          </div>
        </Preview>
      </Part>
      <Part name="SideSheet" m3="md.comp.sheet.side" use={say.sideSheet}>
        {[false, true].map((back) => (
          <Example key={String(back)} shown label={back ? say.sheetKinds.withBack : say.sheetKinds.standard}>
            <Preview stage>
              <div className="mo-fill mo-truncate">
                <SheetBody>
                  <SupportingText medium>{say.page}</SupportingText>
                </SheetBody>
              </div>
              {sheet('standard', back)}
            </Preview>
          </Example>
        ))}
        <div className={grid}>
          <Example shown label={say.sheetKinds.modal}>
            <Preview stage>{sheet('modal')}</Preview>
          </Example>
        </div>
      </Part>
    </>
  );
}
