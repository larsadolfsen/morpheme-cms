import { Example, Part, PartGroup, PartSub } from './editor/components/PartsShown';
import FrameParts from './editor/shell/FrameParts';
import { Preview } from './editor/components/Preview';
import {
  SiteButton,
  SiteAvatar,
  SiteCard,
  SiteCheckbox,
  SiteChip,
  SiteIconButton,
  SiteImageTile,
  SiteList,
  SiteListItem,
  SiteTextField,
  buttonShapes,
  buttonSizes,
  iconButtonSizes,
  cardKinds,
  chipKinds,
  chipSetLayouts,
  SiteChipSet,
  iconButtonWidths,
} from './themeUi';
import ContainmentParts from './editor/screens/developer/ContainmentParts';
import NavigationParts from './editor/shell/NavigationParts';
import ActionParts from './editor/screens/developer/ActionParts';
import SelectionParts from './editor/screens/developer/SelectionParts';
import CommunicationParts from './editor/screens/developer/CommunicationParts';
import NavigationRestParts from './editor/shell/NavigationRestParts';
import PickerParts from './editor/screens/developer/PickerParts';
import { OnSite, buttonKinds, iconButtonKinds } from './standard/view';
import { exampleImage } from './editor/screens/developer/examples';
import { t } from './i18n';
import { Svg } from './icon';

const { screens } = t.parts;

function ChipParts() {
  const row = 'mo-editor-parts-row';
  const { input, filter, suggestion, assist } = screens.chipKinds;
  return (
    <Part name="Chip" m3="md.comp.chip" use={screens.chip}>
      <Preview>
        <div className="mo-editor-parts-chips">
          <PartSub name={screens.rows.kinds}>
            <div className={row}>
              {chipKinds.map((k) => (
                <SiteChip key={k} kind={k} label={screens.chipKinds[k]} />
              ))}
            </div>
          </PartSub>
          <PartSub name={screens.elevated}>
            <div className={`${row} mo-editor-parts-chip-image`} style={{ backgroundImage: `url("${exampleImage}")` }}>
              <SiteChip elevated icon="calendar_today" label={`${assist} · ${screens.elevated}`} />
              <SiteChip elevated kind="filter" label={`${filter} · ${screens.elevated}`} />
              <SiteChip elevated kind="filter" selected label={screens.selected} />
              <SiteChip elevated kind="suggestion" label={`${suggestion} · ${screens.elevated}`} />
            </div>
          </PartSub>
          <PartSub name={screens.selected}>
            <div className={row}>
              <Example label={`${filter} · ${screens.selected}`} flat>
                <SiteChip kind="filter" selected label={screens.selected} />
              </Example>
              <SiteChip kind="filter" label={filter} />
              <SiteChip kind="suggestion" selected label={`${suggestion} · ${screens.selected}`} />
              <SiteChip icon="calendar_today" label={screens.withIcon} />
              <SiteChip kind="input" trailingIcon="close" label={input} />
              <SiteChip kind="input" avatar={exampleImage} removeLabel={screens.remove(screens.withAvatar)} label={screens.withAvatar} />
              <Example label={`${input} · ${screens.selected}`} flat>
                <SiteChip kind="input" selected removeLabel={screens.remove(screens.selected)} label={screens.selected} />
              </Example>
              <SiteChip kind="input" dragged avatar={exampleImage} label={screens.dragged} />
              <SiteChip plain label={screens.plain} />
            </div>
          </PartSub>
          <PartSub name={screens.disabled}>
            <div className={row}>
              {chipKinds.map((k) => (
                <Example key={k} label={screens.chipKinds[k]} flat>
                  <SiteChip kind={k} disabled label={screens.disabled} />
                </Example>
              ))}
              <Example label={screens.example(1)} flat>
                <SiteChip kind="input" disabled removeLabel={screens.remove(screens.disabled)} label={screens.disabled} />
              </Example>
              <SiteChip elevated disabled label={`${screens.elevated} · ${screens.disabled}`} />
              <Example label={screens.example(2)} flat>
                <SiteChip href="" disabled label={screens.disabled} />
              </Example>
            </div>
          </PartSub>
        </div>
      </Preview>
    </Part>
  );
}

function ChipSetParts() {
  return (
    <Part name="ChipSet" m3="md.comp.chip" use={screens.chipSet}>
      <Preview>
        <div className="mo-editor-parts-chip-sets">
          {chipSetLayouts.map((layout) => (
            <SiteChipSet key={layout} layout={layout} label={screens.chipSetLayouts[layout]}>
              {[...chipKinds, ...chipKinds].map((k, i) => (
                <SiteChip key={i} kind="filter" selected={!i} label={`${screens.chipSetLayouts[layout]} ${i + 1}`} />
              ))}
            </SiteChipSet>
          ))}
        </div>
      </Preview>
    </Part>
  );
}

const toggleKinds = buttonKinds.filter((k) => k !== 'text');

function ButtonParts() {
  const row = 'mo-editor-parts-row';
  const kinds = t.blocks.buttons.kinds;
  return (
    <>
      <Part name="Button" m3="md.comp.button" use={screens.button}>
        <Preview>
          <div className="mo-editor-parts-chips">
            <PartSub name={screens.rows.kinds}>
              <div className={row}>
                {buttonKinds.map((k) => (
                  <SiteButton key={k} kind={k}>
                    {kinds[k]}
                  </SiteButton>
                ))}
              </div>
            </PartSub>
            <PartSub name={screens.rows.sizes}>
              <div className={row}>
                {buttonSizes.map((size) => (
                  <SiteButton key={size} size={size}>
                    {screens.sizes[size]}
                  </SiteButton>
                ))}
              </div>
            </PartSub>
            <PartSub name={`${screens.rows.sizes}, ${screens.shapes.square}`}>
              <div className={row}>
                {buttonSizes.map((size) => (
                  <SiteButton key={size} size={size} shape="square" kind="tonal">
                    {screens.sizes[size]}
                  </SiteButton>
                ))}
              </div>
            </PartSub>
            {buttonShapes.map((shape) => (
              <PartSub key={shape} name={screens.subs.toggle(screens.shapes[shape])}>
                <div className={row}>
                  {toggleKinds.map((k) => (
                    <Example key={k} label={kinds[k]} flat>
                      {([false, true] as const).map((on) => (
                        <SiteButton key={`${k}-${on}`} kind={k} shape={shape} selected={on} icon="favorite">
                          {on ? screens.toggle.on : screens.toggle.off}
                        </SiteButton>
                      ))}
                    </Example>
                  ))}
                </div>
              </PartSub>
            ))}
            <PartSub name={screens.rows.states}>
              <div className={row}>
                <Example label={screens.example(1)} flat>
                  <SiteButton icon="call">{screens.withIcon}</SiteButton>
                </Example>
                <Example label={screens.example(2)} flat>
                  <SiteButton kind="outlined" trailingIcon="arrow_forward">
                    {screens.withIcon}
                  </SiteButton>
                </Example>
                <Example label={screens.errorOutlined} flat>
                  <SiteButton kind="outlined" tone="error" icon="delete" data-error-tone="outlined">
                    {screens.errorOutlined}
                  </SiteButton>
                </Example>
                <Example label={screens.errorFilled} flat>
                  <SiteButton tone="error" icon="delete" data-error-tone="filled">
                    {screens.errorFilled}
                  </SiteButton>
                </Example>
                {buttonKinds.map((k) => (
                  <Example key={k} label={`${kinds[k]}, ${screens.disabled}`} flat>
                    <SiteButton kind={k} disabled>
                      {screens.disabled}
                    </SiteButton>
                  </Example>
                ))}
                <Example label={`${screens.selected}, ${screens.disabled}`} flat>
                  <SiteButton selected disabled>
                    {screens.disabled}
                  </SiteButton>
                </Example>
              </div>
            </PartSub>
          </div>
        </Preview>
      </Part>
      <Part name="IconButton" m3="md.comp.icon-button" use={screens.iconButton}>
        <Preview>
          <div className="mo-editor-parts-chips">
            <PartSub name={screens.rows.kinds}>
              <div className={row}>
                {iconButtonKinds.map((k) => (
                  <SiteIconButton key={k} kind={k} icon="close" label={screens.iconKinds[k]} title={screens.iconKinds[k]} />
                ))}
              </div>
            </PartSub>
            <PartSub name={screens.rows.sizes}>
              <div className={row}>
                {iconButtonSizes.map((size) => (
                  <SiteIconButton
                    key={size}
                    kind="filled"
                    size={size}
                    icon="call"
                    label={screens.sizes[size]}
                    title={screens.sizes[size]}
                  />
                ))}
              </div>
            </PartSub>
            <PartSub name={`${screens.rows.sizes}, ${screens.shapes.square}`}>
              <div className={row}>
                {iconButtonSizes.map((size) => (
                  <SiteIconButton
                    key={size}
                    kind="tonal"
                    size={size}
                    shape="square"
                    icon="call"
                    label={`${screens.sizes[size]}, ${screens.shapes.square}`}
                    title={`${screens.sizes[size]}, ${screens.shapes.square}`}
                  />
                ))}
              </div>
            </PartSub>
            <PartSub name={screens.subs.widths}>
              <div className={row}>
                {(['small', 'medium'] as const).flatMap((size) =>
                  iconButtonWidths.map((width) => (
                    <SiteIconButton
                      key={`${size}-${width}`}
                      kind="outlined"
                      size={size}
                      width={width}
                      icon="call"
                      label={`${screens.sizes[size]}, ${screens.widths[width]}`}
                      title={`${screens.sizes[size]}, ${screens.widths[width]}`}
                    />
                  )),
                )}
              </div>
            </PartSub>
            {buttonShapes.map((shape) => (
              <PartSub key={shape} name={screens.subs.toggle(screens.shapes[shape])}>
                <div className={row}>
                  {iconButtonKinds.map((k) =>
                    ([false, true] as const).map((on) => (
                      <SiteIconButton
                        key={`${k}-${on}`}
                        kind={k}
                        shape={shape}
                        selected={on}
                        icon="favorite"
                        label={`${screens.iconKinds[k]}, ${on ? screens.toggle.on : screens.toggle.off}`}
                        title={`${screens.iconKinds[k]}, ${on ? screens.toggle.on : screens.toggle.off}`}
                      />
                    )),
                  )}
                </div>
              </PartSub>
            ))}
            <PartSub name={screens.rows.states}>
              <div className={row}>
                {iconButtonKinds.map((k) => (
                  <Example key={k} label={screens.iconKinds[k]} flat>
                    <SiteIconButton kind={k} icon="call" label={screens.disabled} disabled />
                  </Example>
                ))}
                <Example label={screens.selected} flat>
                  <SiteIconButton kind="filled" icon="call" label={screens.disabled} selected disabled />
                </Example>
              </div>
            </PartSub>
          </div>
        </Preview>
      </Part>
    </>
  );
}

function FieldParts() {
  const fields = 'mo-editor-parts-field-grid';
  return (
    <>
      <Part name="TextField" m3="md.comp.text-field" use={screens.textField}>
        <Preview>
          <div className="mo-editor-parts-fields">
            {(['outlined', 'filled'] as const).map((kind) => (
              <PartSub key={kind} name={screens.fieldKinds[kind]}>
                <div className={fields}>
                  <SiteTextField kind={kind} label={screens.fieldLabel} type="email" />
                  <SiteTextField kind={kind} label={screens.fieldLabel} type="email" defaultValue={screens.fieldValue} />
                  <SiteTextField kind={kind} label={screens.fieldLabel} type="email" supporting={screens.fieldSupporting} />
                  <SiteTextField kind={kind} label={screens.fieldLabel} type="email" defaultValue="name@" error={screens.fieldError} />
                  <SiteTextField
                    kind={kind}
                    label={screens.fieldLabel}
                    type="email"
                    required
                    data-part="invalid-field"
                    supporting={screens.fieldSupporting}
                    invalidText={screens.fieldError}
                  />
                  <SiteTextField kind={kind} label={screens.fieldLabel} hideLabel type="email" placeholder={screens.fieldPlaceholder} />
                  <SiteTextField kind={kind} label={screens.fieldLabel} type="email" disabled />
                  <SiteTextField kind={kind} label={screens.fieldLabel} type="email" leadingIcon="mail" />
                  <SiteTextField
                    kind={kind}
                    label={screens.fieldSearch}
                    hideLabel
                    type="search"
                    placeholder={screens.fieldSearch}
                    leadingIcon="search"
                    clearLabel={screens.fieldClear}
                    defaultValue={screens.fieldNote}
                  />
                  <SiteTextField
                    kind={kind}
                    label={screens.fieldPhone}
                    type="tel"
                    prefix={screens.fieldPrefix}
                    defaultValue="12 34 56 78"
                  />
                  <SiteTextField
                    kind={kind}
                    label={screens.fieldPrice}
                    inputMode="numeric"
                    suffix={screens.fieldSuffix}
                    defaultValue="450"
                  />
                  <SiteTextField
                    kind={kind}
                    label={screens.fieldPrice}
                    type="number"
                    data-part="invalid-number"
                    supporting={screens.fieldNameSupporting}
                    invalidText={t.check.notANumber}
                  />
                  <SiteTextField
                    kind={kind}
                    label={screens.fieldLabel}
                    type="email"
                    defaultValue="name@"
                    error={screens.fieldError}
                    leadingIcon="mail"
                    errorIcon
                  />
                  <SiteTextField
                    kind={kind}
                    label={screens.fieldPassword}
                    type="password"
                    defaultValue={screens.fieldPasswordValue}
                    passwordLabel={screens.fieldShowPassword}
                  />
                  <SiteTextField
                    kind={kind}
                    label={screens.fieldName}
                    supporting={screens.fieldNameSupporting}
                    counter
                    maxLength={30}
                    defaultValue={screens.fieldValue}
                  />
                  <SiteTextField kind={kind} label={screens.fieldReadOnly} readOnly defaultValue={screens.fieldReadOnlyValue} />
                  <SiteTextField kind={kind} label={screens.fieldMessage} multiline defaultValue={screens.fieldMessageValue} />
                  <SiteTextField kind={kind} label={screens.fieldNote} rows={3} counter maxLength={200} />
                </div>
              </PartSub>
            ))}
          </div>
        </Preview>
      </Part>
      <Part name="Checkbox" m3="md.comp.checkbox" use={screens.checkbox}>
        <Preview>
          <div className={`${fields} mo-editor-parts-checkboxes`}>
            <Example label={screens.example(1)} flat>
              <SiteCheckbox label={screens.checkboxLabel} />
            </Example>
            <Example label={screens.example(2)} flat>
              <SiteCheckbox label={screens.checkboxLabel} checked />
            </Example>
            <Example label={screens.example(3)} flat>
              <SiteCheckbox label={screens.checkboxLabel} supporting={screens.checkboxSupporting} />
            </Example>
            <Example label={screens.example(4)} flat>
              <SiteCheckbox label={screens.checkboxLabel} supporting={screens.checkboxSupporting} checked disabled />
            </Example>
            <Example label={screens.example(5)} flat>
              <SiteCheckbox label={screens.checkboxParent} supporting={screens.checkboxSupporting} indeterminate />
            </Example>
            <Example label={screens.example(6)} flat>
              <SiteCheckbox label={screens.checkboxParent} indeterminate disabled />
            </Example>
            <Example label={screens.example(7)} flat>
              <SiteCheckbox label={screens.checkboxLabel} error={screens.checkboxError} />
            </Example>
            <Example label={screens.example(8)} flat>
              <SiteCheckbox label={screens.checkboxLabel} error={screens.checkboxError} checked />
            </Example>
          </div>
        </Preview>
      </Part>
    </>
  );
}

function CardParts() {
  const say = screens.cardsAndLists;
  const [one, link, withIcon] = say.items;
  const lists = say.lists;
  const [icon, avatar, avatarImage, image, video] = lists.headlines;
  const [checkbox, radio, switchItem, after] = lists.choices;
  return (
    <>
      <Part name="Card" m3="md.comp.card" use={say.card}>
        <Preview>
          <div className="mo-editor-parts-cards">
            {cardKinds.map((k) => (
              <SiteCard key={k} kind={k} headline={say.kinds[k]} supporting={say.text} />
            ))}
            <SiteCard href="" headline={say.link} supporting={say.text} />
            {cardKinds.map((k) => (
              <Example key={`${k}-parts`} label={say.kinds[k]} flat>
                <SiteCard
                  kind={k}
                  media={<img src={exampleImage} alt="" />}
                  headline={say.anatomy.headline}
                  subhead={say.kinds[k]}
                  supporting={say.anatomy.supporting}
                  actions={
                    <>
                      <SiteButton kind="text">{say.anatomy.save}</SiteButton>
                      <SiteButton kind="text">{say.anatomy.learnMore}</SiteButton>
                    </>
                  }
                />
              </Example>
            ))}
            <Example label={say.plain} flat>
              <SiteCard
                kind="plain"
                media={<img src={exampleImage} alt="" />}
                headline={say.anatomy.headline}
                supporting={say.anatomy.supporting}
              />
            </Example>
            <Example label={say.plainLink} flat>
              <OnSite>
                <SiteCard
                  kind="plain"
                  href="#developer/parts/ui"
                  media={<img src={exampleImage} alt="" />}
                  headline={say.anatomy.headline}
                  supporting={say.anatomy.supporting}
                />
              </OnSite>
            </Example>
            <SiteCard
              kind="outlined"
              icon={<Svg name="favorite" size={24} />}
              headline={say.anatomy.headline}
              supporting={say.anatomy.supporting}
            />
            <SiteCard href="" kind="filled" headline={say.anatomy.headline} subhead={say.link} supporting={say.anatomy.supporting} />
            <SiteCard kind="outlined" selected headline={say.anatomy.headline} supporting={say.anatomy.supporting} />
            {[say.unchecked, say.checked].map((label) => (
              <Example key={label} label={label} flat>
                <SiteImageTile
                  label={label}
                  ratio={1.5}
                  selection={{ label, checked: label === say.checked, selecting: true, onChange: () => {} }}
                >
                  <img src={exampleImage} alt="" />
                </SiteImageTile>
              </Example>
            ))}
            {cardKinds.map((k) => (
              <SiteCard key={k} kind={k} dragged headline={`${say.kinds[k]} · ${screens.dragged}`} supporting={say.text} />
            ))}
          </div>
          <div className="mo-editor-parts-fields">
            {(['Leading', 'Trailing'] as const).map((side) =>
              (['plain', 'outlined'] as const).map((k) => (
                <PartSub key={`${side}-${k}`} name={say.mediaAtSide[side][k]}>
                  <SiteCard
                    kind={k}
                    media={<img src={exampleImage} alt="" />}
                    mediaPlacement={side}
                    headline={say.anatomy.headline}
                    supporting={say.anatomy.supporting}
                  />
                </PartSub>
              )),
            )}
          </div>
        </Preview>
      </Part>
      <Part name="Avatar" m3="none" use={say.avatar}>
        <Preview>
          <div className="mo-editor-parts-list-row">
            <SiteAvatar>{lists.letter}</SiteAvatar>
            <SiteAvatar image={{ src: exampleImage }} />
          </div>
        </Preview>
      </Part>
      <Part name="List" m3="md.comp.list" use={say.list}>
        <Preview>
          <div className="mo-editor-parts-lists">
            <SiteCard>
              <SiteList>
                <SiteListItem headline={one} />
                <SiteListItem href="" headline={link} trailing={<Svg name="arrow_forward" size={18} />} />
                <SiteListItem
                  href=""
                  leading={<Svg name="call" size={24} />}
                  headline={withIcon}
                  supporting={say.supporting}
                  trailing={<Svg name="keyboard_arrow_right" size={20} />}
                />
              </SiteList>
            </SiteCard>
            <SiteCard>
              <SiteList aria-label={lists.lines}>
                <SiteListItem href="" headline={one} trailingSupporting={lists.trailing} />
                <SiteListItem href="" headline={one} supporting={say.supporting} trailingIcon="keyboard_arrow_right" />
                <SiteListItem
                  href=""
                  subhead={lists.overline}
                  headline={one}
                  supporting={say.supporting}
                  trailingIcon="keyboard_arrow_right"
                />
                <SiteListItem
                  href=""
                  lines={3}
                  leadingIcon="calendar_today"
                  headline={one}
                  supporting={lists.long}
                  trailingSupporting={lists.trailing}
                />
              </SiteList>
            </SiteCard>
            <SiteCard>
              <SiteList dividers="inset" aria-label={lists.leading}>
                <SiteListItem href="" leadingIcon="call" headline={icon} supporting={say.supporting} trailingIcon="keyboard_arrow_right" />
                <SiteListItem
                  href=""
                  leadingAvatar={lists.letter}
                  headline={avatar}
                  supporting={say.supporting}
                  trailingSupporting={lists.trailing}
                />
                <SiteListItem href="" leadingAvatar={{ src: exampleImage }} headline={avatarImage} supporting={say.supporting} />
                <SiteListItem href="" leadingImage={{ src: exampleImage }} headline={image} supporting={say.supporting} />
                <SiteListItem href="" leadingVideo={{ src: exampleImage }} lines={3} headline={video} supporting={lists.long} />
              </SiteList>
            </SiteCard>
            <SiteCard>
              <SiteList aria-label={lists.controls}>
                <SiteListItem control={{ type: 'checkbox', checked: true }} headline={checkbox} supporting={say.supporting} />
                <SiteListItem
                  control={{ type: 'radio-button', name: 'parts-list-radio', checked: true }}
                  headline={`${radio}, ${screens.toggle.on}`}
                />
                <SiteListItem control={{ type: 'radio-button', name: 'parts-list-radio' }} headline={`${radio}, ${screens.toggle.off}`} />
                <SiteListItem
                  control={{ type: 'switch', checked: true, icons: 'selected' }}
                  leadingIcon="dark_mode"
                  headline={switchItem}
                />
                <SiteListItem control={{ type: 'checkbox', at: 'trailing' }} leadingAvatar={lists.letter} headline={after} />
              </SiteList>
            </SiteCard>
            <SiteCard>
              <SiteList aria-label={lists.states}>
                <SiteListItem href="" selected leadingIcon="house" headline={lists.selected} supporting={say.supporting} />
                <SiteListItem href="" disabled leadingIcon="house" headline={lists.disabled} supporting={say.supporting} />
                <SiteListItem control={{ type: 'switch' }} disabled headline={lists.disabled} />
              </SiteList>
            </SiteCard>
            <SiteCard>
              <SiteList aria-label={lists.more}>
                <SiteListItem
                  onClick={() => {}}
                  leadingIcon="edit"
                  headline={lists.tapped}
                  supporting={say.supporting}
                  trailingIcon="keyboard_arrow_right"
                />
                <SiteListItem
                  href=""
                  headline={lists.withActions}
                  supporting={lists.long}
                  truncate
                  actions={<SiteIconButton icon="delete" label={lists.remove} />}
                />
                <SiteListItem href="" headline={lists.address} supporting={lists.sendsTo} />
              </SiteList>
            </SiteCard>
            {(['middle-inset', 'none'] as const).map((dividers) => (
              <SiteCard key={dividers}>
                <SiteList dividers={dividers} aria-label={lists.dividers[dividers]}>
                  {[icon, avatar, image].map((h) => (
                    <SiteListItem
                      key={h}
                      href=""
                      leadingIcon="call"
                      headline={`${lists.dividers[dividers]} · ${h}`}
                      trailingIcon="keyboard_arrow_right"
                    />
                  ))}
                </SiteList>
              </SiteCard>
            ))}
            <SiteList kind="segmented" aria-label={lists.segmented}>
              <SiteListItem
                href=""
                leadingIcon="call"
                headline={lists.segmented}
                supporting={say.supporting}
                trailingIcon="keyboard_arrow_right"
              />
              <SiteListItem
                href=""
                selected
                leadingIcon="mail"
                headline={lists.selected}
                supporting={say.supporting}
                trailingIcon="keyboard_arrow_right"
              />
              <SiteListItem control={{ type: 'checkbox', checked: true }} headline={checkbox} />
              <SiteListItem control={{ type: 'switch' }} leadingIcon="dark_mode" headline={switchItem} />
              <SiteListItem href="" disabled leadingIcon="location_on" headline={lists.disabled} />
            </SiteList>
            <SiteList expand aria-label={lists.expand[0]}>
              {lists.expand.map((h, i) => (
                <SiteListItem key={h} expand expandName="parts-list-expand" expandOpen={i === 1 ? true : undefined} headline={h}>
                  {lists.expandText}
                </SiteListItem>
              ))}
            </SiteList>
          </div>
        </Preview>
      </Part>
    </>
  );
}

const GROUPS = [
  { id: 'ui', title: () => screens.ui, parts: () => <ButtonParts /> },
  { id: 'fields', title: () => screens.fields, parts: () => <FieldParts /> },
  {
    id: 'chips',
    title: () => screens.chips,
    parts: () => (
      <>
        <ChipParts />
        <ChipSetParts />
      </>
    ),
  },
  { id: 'containment', title: () => screens.containment.title, parts: () => <ContainmentParts /> },
  { id: 'cards', title: () => screens.cardsAndLists.title, parts: () => <CardParts /> },
  {
    id: 'navigation',
    title: () => screens.navigation.title,
    parts: (editor?: boolean) => <NavigationParts scrollSpecimens={!editor} />,
  },
  { id: 'actions', title: () => screens.actions.title, parts: () => <ActionParts /> },
  { id: 'selection', title: () => screens.selection.title, parts: () => <SelectionParts /> },
  { id: 'communication', title: () => screens.communication.title, parts: () => <CommunicationParts /> },
  { id: 'navigationRest', title: () => screens.navigationRest.title, parts: () => <NavigationRestParts /> },
  { id: 'pickers', title: () => screens.pickers.title, parts: () => <PickerParts /> },
  { id: 'frame', title: () => screens.frame.title, parts: () => <FrameParts />, editorOnly: true },
];

export const galleryGroups = (editor: boolean) =>
  GROUPS.filter((g) => editor || !g.editorOnly).map((g) => ({ id: g.id, title: g.title() }));

export function ComponentGallery({ editor = false }: { editor?: boolean }) {
  return (
    <>
      {GROUPS.filter((g) => editor || !g.editorOnly).map((g) => (
        <PartGroup key={g.id} group={g.id} title={g.title()}>
          {g.parts(editor)}
        </PartGroup>
      ))}
    </>
  );
}
