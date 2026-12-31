import { t } from '../../../i18n';
import type { Env } from '../../shell/App';
import { useState, useRef, useMemo, type ChangeEvent } from 'react';
import {
  type Dynamic,
  BASE_COLORS,
  wheelDots,
  canSetBaseColor,
  withBaseColor,
  wheelColors,
  wheelColor,
} from '../../../../lib/dynamic-colors';
import { examples, use, sample } from './texts';
import { useAllIconNames, materialIcon, iconOptions, Icon } from '../../../icon';
import { exampleImage, exampleData } from './examples';
import Screen from '../../shell/Screen';
import {
  SupportingText,
  ImagePick,
  Label,
  SearchRow,
  Choice,
  Filters,
  Group,
  ColorSwatches,
  listClass,
  Notice,
  EmptyNote,
  ProblemNote,
  ChoiceRow,
} from '../../../ui';
import { PartsShown, PartGroup, Part, Example } from '../../components/PartsShown';
import { ArrowLink } from '../../components/ArrowLink';
import TextField from '@theme/ui/TextField';
import { Select } from '../../components/Select';
import { FieldGroup } from '../../components/FieldGroup';
import { ShownValue } from '../../components/ShownValue';
import { IconPicker } from '../../components/IconPicker';
import { SiteList, SiteListItem } from '../../../themeUi';
import Tooltip from '@theme/ui/Tooltip';
import IconButton from '@theme/ui/IconButton';
import { MultiChoice } from '../../components/MultiChoice';
import { SheetLink } from '../../components/SheetLink';
import { ColorField } from '../../components/color-picker/ColorField';
import { PhoneField } from '../../components/PhoneField';
import { ListItem, ListItemLeadingIcon } from '@theme/ui/List';
import { defaultColors } from '@site/editor';
import { LeadingToken } from '../../components/LeadingToken';
import { SelectableSample } from './SelectableSample';
import { SortableSample } from './SortableSample';
import { MenuRow } from '../../components/MenuRow';
import { jurisdictionName } from '../../data/save/r2Caching';
import Button from '@theme/ui/Button';
import { subListClass } from '../../components/subListClass';
import { CheckList } from '../../components/CheckList';
import ScoreRing from '../../components/ScoreRing';
import { NewChoice } from '../../components/NewChoice';
import { ChoiceListItem } from '../../components/ChoiceListItem';
import { BottomSheet } from '../../components/BottomSheet';
import { SheetTitle } from '../../components/SheetTitle';
import { SheetList } from '../../components/SheetList';
import { Option } from '../../components/Option';
import { SheetActions } from '../../components/SheetActions';
import { SheetBody } from '../../components/SheetBody';
import Checkbox from '@theme/ui/Checkbox';
import { PageFrame } from '../../components/PageFrame';
import { FormColumns } from '../../components/FormColumns';
import { ListDetail } from '../../components/ListDetail';
import { WidgetFrame, WidgetGrid, WidgetTile } from '../../components/WidgetGrid';
import { useAtLeast } from '../../hooks/useAtLeast';
import { MainDrawerSample } from '../../shell/MainDrawerParts';
import { NavigationSidebarSample } from './NavigationSidebarSample';
import EditorFooter from '../../shell/EditorFooter';
import { FoldSection } from '../../components/FoldSection';
import { SectionPane } from '../../components/SectionPane';
import Badge from '@theme/ui/Badge';
import { SearchPreview } from '../../components/SearchPreview';
import { SharePreview } from '../../components/SharePreview';
import { ColorsPreview } from '../../components/color-picker/ColorsPreview';
import { ColorTiles } from '../../components/color-picker/ColorTiles';
import { ColorWheel } from '../../components/color-picker/ColorWheel';
import { iconPacks } from '../../data/store/iconPacks';
import { IconSwatches } from '../../components/IconSwatches';
import { Preview } from '../../components/Preview';
import { FieldTypes } from './FieldTypes';

const GROUPS = (['buttons', 'fields', 'lists', 'sheets', 'messages', 'layout', 'fieldTypes'] as const).map((id) => ({
  id,
  title: t.parts.filter.group[id],
}));

function sampleFrameStyle() {
  const probe = document.body.appendChild(document.createElement('span'));
  probe.className = 'mo-typescale-body-large';
  const { fontFamily, fontSize, lineHeight, fontWeight } = getComputedStyle(probe);
  probe.remove();
  return `font: ${fontWeight} ${fontSize}/${lineHeight} ${fontFamily}; padding: 1.5rem`.replaceAll('"', "'");
}

export default function Parts({ env }: { env: Env }) {
  const twoPanes = useAtLeast('expanded');
  const [listDetail, setListDetail] = useState(false);
  const [sort, setSort] = useState('newest');
  const [filter, setFilter] = useState('');
  const [content, setContent] = useState('');
  const [picked, setPicked] = useState('a');
  const [query, setQuery] = useState('');
  const [seo, setSeo] = useState(false);
  const [asMenu, setAsMenu] = useState(false);
  const [color, setColor] = useState('#3f6db3');
  const [wheel, setWheel] = useState<Dynamic>({ source: '#3f6db3', harmony: 'triadic', contrast: 'standard', sourceLocked: true });
  const [phone, setPhone] = useState({ code: '+45', number: examples.contact.phone });
  const [placement, setPlacement] = useState('top');
  const [menuPick, setMenuPick] = useState('auto');
  const [unfolded, setUnfolded] = useState(false);
  const [front, setFront] = useState(true);
  const [mail, setMail] = useState(t.parts.fields.values.email.replace(/@.*/, '@'));
  const mailWrong = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.trim());
  const [icon, setIcon] = useState('favorite');
  const [searchIcons, setSearchIcons] = useState(false);
  const allIcons = useAllIconNames(searchIcons);
  const [image, setImage] = useState(exampleImage);
  const [foldedRow, setFoldedRow] = useState<number | null>(0);
  const [sectionOpen, setSectionOpen] = useState<number | null>(0);
  const [sectionPicked, setSectionPicked] = useState('content');
  const sectionItems = [
    { id: 'settings', label: t.forms.sections.pageSettings, badge: 2 },
    { id: 'content', label: t.forms.sections.content },
    { id: 'other', label: t.forms.otherFields },
  ];
  const [tags, setTags] = useState(['a', 'b']);
  const dialog = useRef<HTMLDialogElement>(null);
  const fieldsDialog = useRef<HTMLDialogElement>(null);
  const pageDialog = useRef<HTMLDialogElement>(null);
  const row = 'mo-row mo-row-wrap';
  const page = useMemo(() => exampleData().relations.pages[1].value, []);

  return (
    <Screen title={t.parts.screens.editor} back={{ href: '#developer/parts', label: t.common.parts.editorParts }}>
      <SupportingText medium>{t.parts.intro('packages/editor/src/ui.tsx')}</SupportingText>
      <PartsShown groups={GROUPS} keep="parts">
        <PartGroup group="buttons">
          <Part name="ArrowLink" use={use.arrowLink}>
            <ArrowLink href="#style/color">{sample.editColors}</ArrowLink>
          </Part>
        </PartGroup>

        <PartGroup group="fields">
          <Part name="InField, Select" use={use.fields}>
            <TextField id="parts-text" label={sample.address} supporting={sample.sendsTo} defaultValue={page} />
            <div>
              <Select
                label={sample.placement}
                id="parts-select"
                title={sample.placement}
                value={placement}
                options={[
                  { value: 'top', label: sample.top },
                  { value: 'list', label: sample.inList },
                ]}
                onChange={setPlacement}
              />
            </div>
            <div>
              <Select
                label={sample.placementOnPage}
                id="parts-select-page"
                title={sample.placementOnPage}
                value={placement}
                options={[
                  { value: 'top', label: sample.top },
                  { value: 'list', label: sample.inList },
                ]}
                href="#developer/parts/editor"
                onChange={setPlacement}
              />
            </div>
          </Part>

          <Part name="InField: problem, limit" use={use.formField}>
            <TextField
              id="parts-field"
              label={t.parts.fields.email}
              error={mailWrong ? t.parts.fields.emailForm : undefined}
              limit={30}
              inputMode="email"
              value={mail}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setMail(e.target.value)}
            />
          </Part>

          <Part name="FieldGroup" use={use.fieldGroup}>
            <FieldGroup label={sample.contact}>
              <TextField id="parts-name" label={sample.name} defaultValue={examples.contact.name} />
            </FieldGroup>
          </Part>

          <Part name="ShownValue" use={use.shownValue}>
            <ShownValue icon={materialIcon('web_asset')}>{sample.standardKind}</ShownValue>
            <ShownValue muted>{sample.fromTitle}</ShownValue>
          </Part>

          <Part name="IconPicker" use={use.iconPicker}>
            <IconPicker
              label={sample.icon}
              value={icon}
              options={iconOptions(t.blocks.icons)}
              all={allIcons}
              onSearch={() => setSearchIcons(true)}
              icon={(name, size) => <Icon name={name} size={size} />}
              onChange={setIcon}
            />
          </Part>

          <Part name="ImagePick" use={use.imagePick}>
            <ImagePick src={image || undefined} onPick={() => setImage(exampleImage)} onRemove={() => setImage('')} />
          </Part>

          <Part name="ListItem expand with actions" use={use.expandRow}>
            <SiteList kind="segmented" expand>
              {[1, 2].map((n, i) => (
                <SiteListItem
                  key={n}
                  expand
                  expandOpen={foldedRow === i}
                  expandToggle={{
                    label: sample.question(n),
                    onToggle: () => setFoldedRow(foldedRow === i ? null : i),
                    row: true,
                  }}
                  headline={sample.question(n)}
                  actions={
                    <Tooltip text={t.common.removeItem(sample.question(n))}>
                      <IconButton icon="delete" label={t.common.removeItem(sample.question(n))} />
                    </Tooltip>
                  }
                >
                  <TextField multiline id={`parts-row-answer-${n}`} label={sample.answer} rows={2} />
                </SiteListItem>
              ))}
            </SiteList>
          </Part>

          <Part name="MultiChoice, SheetLink" use={use.multiChoice}>
            <MultiChoice
              label={sample.group}
              options={['a', 'b', 'c'].map((v) => ({ value: v, label: sample.option(v.toUpperCase()) }))}
              value={tags}
              add={sample.addTag}
              max={3}
              footer={(close) => (
                <SheetLink
                  href="#developer/parts/editor"
                  onClick={(e) => {
                    e.preventDefault();
                    close();
                  }}
                >
                  {sample.newTag}
                </SheetLink>
              )}
              onChange={setTags}
            />
          </Part>

          <Part name="ColorField" use={use.color}>
            <div>
              <Label htmlFor="parts-color" hint={sample.colorHint}>
                {sample.color}
              </Label>
              <ColorField
                id="parts-color"
                label={sample.color}
                value={color}
                swatches={['#3f6db3', '#f4f4f2', '#ffffff', '#1d1d1f', '#6b6b70', '#e2e2e0']}
                onChange={setColor}
              />
            </div>
          </Part>

          <Part name="PhoneField" use={use.phone}>
            <div>
              <PhoneField code={phone.code} onCode={(code) => setPhone({ ...phone, code })}>
                <TextField
                  id="parts-phone"
                  label={sample.phone}
                  inputMode="tel"
                  value={phone.number}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setPhone({ ...phone, number: e.target.value })}
                />
              </PhoneField>
            </div>
          </Part>

          <Part name="SearchRow" use={use.searchRow}>
            <SearchRow
              value={query}
              onChange={setQuery}
              label={t.common.search}
              sort={
                <Choice
                  title={sample.sort}
                  icon={materialIcon('swap_vert')}
                  value={sort}
                  disabled={asMenu}
                  options={[
                    { value: 'newest', label: sample.newest },
                    { value: 'oldest', label: sample.oldest },
                  ]}
                  onChange={setSort}
                />
              }
              filter={
                <Filters
                  title={sample.filter}
                  selected={!!filter}
                  groups={[
                    {
                      title: sample.placement,
                      value: filter,
                      options: [
                        { value: '', label: sample.all },
                        { value: 'top', label: sample.top },
                        { value: 'list', label: sample.inList },
                      ],
                      onChange: setFilter,
                    },
                  ]}
                />
              }
              seo={
                <Tooltip text={seo ? t.library.hideSeo : t.library.showSeo}>
                  <IconButton
                    icon={<Icon name="google-logo" />}
                    label={seo ? t.library.hideSeo : t.library.showSeo}
                    aria-pressed={seo}
                    selected={seo}
                    onClick={() => setSeo(!seo)}
                  />
                </Tooltip>
              }
              view={
                <Tooltip text={asMenu ? t.library.showAsList : t.library.showAsMenu}>
                  <IconButton
                    icon={asMenu ? 'format_list_bulleted' : 'list'}
                    label={asMenu ? t.library.showAsList : t.library.showAsMenu}
                    aria-pressed={asMenu}
                    onClick={() => setAsMenu(!asMenu)}
                  />
                </Tooltip>
              }
            />
          </Part>
        </PartGroup>

        <PartGroup group="lists">
          <Part name="ListItem, Group, ListItemLeadingIcon, LeadingToken" use={use.group}>
            <Group title={sample.group}>
              {[
                { icon: 'folder', label: sample.media, count: 42 },
                { icon: 'edit', label: sample.pages, count: 12 },
              ].map((p) => (
                <ListItem
                  key={p.label}
                  href="#developer/parts/editor"
                  leadingIcon={p.icon}
                  headline={p.label}
                  trailingSupporting={p.count}
                  trailingIcon="keyboard_arrow_right"
                />
              ))}
              <ListItem
                href="#developer/parts/editor"
                leadingIcon="settings"
                headline={sample.cookieBanner}
                supporting={sample.cookieHint}
                trailingIcon="keyboard_arrow_right"
              />
              <ListItem
                leadingImage={{ src: exampleImage }}
                headline={sample.pages}
                supporting="/"
                trailing={
                  <ColorSwatches
                    colors={[
                      defaultColors.light.primary,
                      defaultColors.light['surface-container-high'],
                      defaultColors.light.surface,
                      defaultColors.light['on-surface'],
                    ]}
                    label={t.colors.light}
                  />
                }
              />
              <ListItem
                leadingMedia={<LeadingToken kind="shape" value="var(--mo-sys-shape-corner-medium)" />}
                headline={sample.corners}
                supporting="--mo-sys-shape-corner-medium"
              />
            </Group>
            <div className={row}>
              <ListItemLeadingIcon icon="folder" />
              <ListItemLeadingIcon icon="edit" selected />
            </div>
            <Group title={sample.rows}>
              <ListItem headline={sample.versionNow} />
              <ListItem disabled headline={t.library.pageGone} />
              <ListItem onClick={() => {}} leadingIcon="logout" headline={t.library.logOut} />
            </Group>
          </Part>

          <Part name="ListItem selectable, selecting, selected, selectOnLeading" use={use.selectRow}>
            <SelectableSample />
          </Part>

          <Part name="useSortable" use={use.sortRow}>
            <SortableSample />
          </Part>

          <Part name="MenuRow" use={use.menuRow}>
            <Example label={t.parts.screens.example(1)} flat>
              <MenuRow
                label={t.advanced.place}
                hint={t.advanced.placeHint}
                value={menuPick}
                options={[
                  { value: 'auto', label: t.advanced.placeAuto },
                  { value: 'eu', label: jurisdictionName('eu') },
                ]}
                onChange={setMenuPick}
              />
            </Example>
            <Example label={t.parts.screens.example(2)} flat>
              <MenuRow
                label={t.advanced.place}
                value="auto"
                options={[{ value: 'auto', label: t.advanced.placeAuto }]}
                disabled
                onChange={() => {}}
              />
            </Example>
          </Part>

          <Part name="subListClass" use={use.unfold}>
            <ul className={listClass}>
              <ListItem
                href="#developer/parts/editor"
                headline={sample.pages}
                actions={
                  <>
                    <Button
                      kind="text"
                      trailingIcon={unfolded ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}
                      aria-expanded={unfolded}
                      aria-label={t.library.unfoldName(
                        3,
                        unfolded ? t.library.hideSubpagesOf(sample.pages) : t.library.showSubpagesOf(sample.pages),
                      )}
                      title={unfolded ? t.library.hideSubpages : t.library.showSubpages}
                      className="mo-keep"
                      onClick={() => setUnfolded(!unfolded)}
                    >
                      3
                    </Button>
                  </>
                }
              />
              {unfolded && (
                <li>
                  <ul className={subListClass}>
                    {[1, 2, 3].map((n) => (
                      <ListItem key={n} href="#developer/parts/editor" headline={sample.subpage(n)} />
                    ))}
                  </ul>
                </li>
              )}
            </ul>
          </Part>

          <Part name="CheckList" use={use.checkList}>
            <CheckList
              title={t.forms.seoRating.title}
              items={[
                { ok: true, text: t.forms.seoRating.oneH1 },
                { ok: false, text: t.forms.seoRating.longTitle(72), fix: t.forms.seoRating.fixTitle },
                { ok: true, text: t.forms.seoRating.goodDescription(148) },
              ]}
            />
          </Part>

          <Part name="ScoreRing" use={use.scoreRing}>
            <Group>
              {[95, 67, 33].map((score, i) => (
                <ListItem key={score} leading={<ScoreRing score={score} label={t.seo.scoreLabel(score)} />} headline={examples.pages[i]} />
              ))}
            </Group>
          </Part>
        </PartGroup>

        <PartGroup group="sheets">
          <Part
            name="sheet, SheetTitle, SheetList, Option, SheetBody, SheetActions, Choice, ChoiceListItem, PickListItem, Filters, NewChoice"
            use={`${use.sheet} ${use.sheetBody}`}
          >
            <div className={row}>
              <Button kind="outlined" onClick={() => dialog.current?.showModal()}>
                {sample.openSheet}
              </Button>
              <Button kind="outlined" onClick={() => fieldsDialog.current?.showModal()}>
                {sample.openFields}
              </Button>
              <NewChoice
                title={sample.newPopup}
                options={[
                  { value: 'standard', label: sample.standardKind, hint: sample.standardKindHint, icon: materialIcon('web_asset') },
                  { value: 'app', label: sample.appKind, hint: sample.appKindHint, icon: materialIcon('mail') },
                ]}
                onChange={() => {}}
              />
              <Choice
                title={sample.sort}
                icon={materialIcon('swap_vert')}
                value={sort}
                options={[
                  { value: 'newest', label: sample.newest },
                  { value: 'oldest', label: sample.oldest },
                ]}
                onChange={setSort}
              />
              <Filters
                title={sample.filter}
                selected={!!filter || !!content}
                groups={[
                  {
                    title: sample.placement,
                    value: filter,
                    options: [
                      { value: '', label: sample.all },
                      { value: 'top', label: sample.top },
                      { value: 'list', label: sample.inList },
                    ],
                    onChange: setFilter,
                  },
                  {
                    title: sample.group,
                    value: content,
                    options: [
                      { value: '', label: sample.all },
                      { value: 'pages', label: sample.pages },
                      { value: 'media', label: sample.media },
                    ],
                    onChange: setContent,
                  },
                ]}
              />
            </div>
            <Group>
              <ChoiceListItem
                title={sample.sort}
                search={t.common.search}
                value={sort}
                options={[
                  { value: 'newest', label: sample.newest },
                  { value: 'oldest', label: sample.oldest },
                ]}
                onChange={setSort}
              />
            </Group>
            <BottomSheet ref={dialog} aria-label={sample.aSheet} onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
              <SheetTitle title={sample.aSheet} onClose={() => dialog.current?.close()} />
              <SheetList div>
                <SheetList title={sample.group}>
                  {['a', 'b', 'c'].map((v) => (
                    <Option key={v} selected={picked === v} onClick={() => setPicked(v)}>
                      {sample.option(v.toUpperCase())}
                    </Option>
                  ))}
                </SheetList>
              </SheetList>
              <SheetActions
                onCancel={() => dialog.current?.close()}
                onDone={() => dialog.current?.close()}
                done={t.common.save}
                start={
                  <Button kind="text" icon="delete">
                    {t.common.remove}
                  </Button>
                }
              />
            </BottomSheet>
          </Part>
          <BottomSheet
            ref={fieldsDialog}
            aria-label={sample.withFields}
            onClick={(e) => e.target === fieldsDialog.current && fieldsDialog.current?.close()}
          >
            <SheetTitle title={sample.withFields} onClose={() => fieldsDialog.current?.close()} />
            <SheetBody>
              <TextField id="parts-sheet-text" label={sample.name} defaultValue={examples.contact.name} />
              <Checkbox
                label={sample.showOnFront}
                checked={front}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setFront(e.target.checked)}
              />
            </SheetBody>
            <SheetActions
              onCancel={() => fieldsDialog.current?.close()}
              onDone={() => fieldsDialog.current?.close()}
              done={t.common.save}
            />
          </BottomSheet>

          <Part name="PageFrame" use={use.fullScreenSheet}>
            <div className={row}>
              <Button kind="outlined" onClick={() => pageDialog.current?.showModal()}>
                {sample.openPage}
              </Button>
            </div>
            <BottomSheet
              full
              ref={pageDialog}
              aria-label={sample.aPage}
              onClick={(e) => e.target === pageDialog.current && pageDialog.current?.close()}
            >
              <SheetTitle title={sample.aPage} onClose={() => pageDialog.current?.close()} />
              <PageFrame
                title={sample.aPage}
                width={390}
                html={`<!doctype html><html><body style="${sampleFrameStyle()}"><h1>${sample.aPage}</h1><p>${sample.pageText}</p></body></html>`}
              />
            </BottomSheet>
          </Part>
        </PartGroup>

        <PartGroup group="messages">
          <Part name="Notice" use={use.notice}>
            <Notice title={sample.noticeTitle} action={<Button kind="text">{sample.noticeAction}</Button>}>
              {sample.noticeText}
            </Notice>
          </Part>

          <Part name="EmptyNote" use={use.emptyNote}>
            <EmptyNote busy>{t.app.loading}</EmptyNote>
            <ul className={listClass}>
              <EmptyNote item>{t.forms.noneFound}</EmptyNote>
            </ul>
          </Part>

          <Part name="ProblemNote" use={use.problemNote}>
            <ProblemNote>{t.check.fillIn(sample.name)}</ProblemNote>
          </Part>
        </PartGroup>

        <PartGroup group="layout">
          <Part name="FormColumns" use={use.formColumns}>
            <FormColumns
              first={<Label>{sample.status}</Label>}
              main={<TextField multiline id="parts-columns" label={t.forms.text} rows={4} />}
              side={<h2 className="mo-typescale-title-large">{t.forms.otherFields}</h2>}
            />
          </Part>

          <Part name="ListDetail" use={use.listDetail}>
            <ListDetail
              list={
                <SiteList kind="segmented">
                  <SiteListItem headline={sample.name} selected={twoPanes && listDetail} onClick={() => setListDetail(true)} />
                </SiteList>
              }
              twoPanes={twoPanes}
              headline={listDetail ? sample.name : undefined}
              empty={use.listDetailEmpty}
              onClose={() => setListDetail(false)}
            >
              <SupportingText medium>{sample.status}</SupportingText>
            </ListDetail>
          </Part>

          <Part name="WidgetGrid, WidgetTile, WidgetFrame" use={use.widgetGrid}>
            <WidgetGrid>
              <WidgetTile size="small" label={sample.status}>
                <h2 className="mo-typescale-title-medium">{sample.status}</h2>
              </WidgetTile>
              <WidgetTile size="small" label={sample.name}>
                <h2 className="mo-typescale-title-medium">{sample.name}</h2>
              </WidgetTile>
              <WidgetFrame id="parts-widget" label={sample.status}>
                <h2 className="mo-typescale-title-medium">{sample.status}</h2>
              </WidgetFrame>
              <WidgetFrame id="parts-widget-target" label={sample.name} dropTarget>
                <h2 className="mo-typescale-title-medium">{sample.name}</h2>
              </WidgetFrame>
            </WidgetGrid>
          </Part>

          <Part name="MainDrawer, MainDrawerSection, MainDrawerItem, MenuButton" use={use.mainDrawer}>
            <MainDrawerSample />
          </Part>

          <Part name="NavigationSidebar" use={use.navigationSidebar}>
            <NavigationSidebarSample />
          </Part>

          <Part name="EditorFooter" use={use.editorFooter}>
            <EditorFooter />
          </Part>

          <Part name="FoldSection" use={use.foldSection}>
            <div>
              {[t.forms.sections.content, t.forms.otherFields].map((title, i) => (
                <FoldSection
                  key={title}
                  title={title}
                  open={sectionOpen === i}
                  onToggle={() => setSectionOpen(sectionOpen === i ? null : i)}
                >
                  <TextField id={`parts-section-${i}`} label={sample.name} />
                </FoldSection>
              ))}
            </div>
          </Part>

          <Part name="SectionPane" use={use.sectionList}>
            <div className="mo-grid mo-grid-3">
              <SectionPane title={examples.pages[0]}>
                <nav aria-label={t.forms.sections.title}>
                  <SheetList>
                    {sectionItems.map(({ id, label, badge }) => (
                      <ListItem
                        key={id}
                        headline={label}
                        truncate
                        selected={id === sectionPicked}
                        aria-current={id === sectionPicked ? 'location' : undefined}
                        trailingSupporting={badge ? <Badge count={badge} /> : undefined}
                        onClick={() => setSectionPicked(id)}
                      />
                    ))}
                  </SheetList>
                </nav>
              </SectionPane>
            </div>
          </Part>

          <Part name="SearchPreview" use={use.searchPreview}>
            <SearchPreview
              domain={sample.domain}
              path=""
              siteName={sample.domain}
              title={examples.pages[0]}
              description={examples.text}
              date="2026-10-01"
              keyword={examples.text.split(' ')[1]}
            />
          </Part>

          <Part name="SharePreview" use={use.sharePreview}>
            <SharePreview image={exampleImage} domain={sample.domain} title={examples.pages[0]} description={examples.text} />
          </Part>

          <Part name="ColorsPreview" use={use.colorsPreview}>
            <div className="mo-grid mo-grid-2">
              {(['light', 'dark'] as const).map((m) => (
                <ColorsPreview key={m} colors={defaultColors[m]} title={t.colors.preview.title(t.colors[m])} />
              ))}
            </div>
          </Part>

          <Part name="ColorSwatches" use={use.colorSwatches}>
            <ColorSwatches
              colors={[
                defaultColors.light.primary,
                defaultColors.light['surface-container-high'],
                defaultColors.light.surface,
                defaultColors.light['on-surface'],
              ]}
              label={t.colors.light}
            />
          </Part>

          <Part name="ColorTiles" use={use.colorTiles}>
            <ColorTiles
              label={t.colors.dynamic.base}
              colors={BASE_COLORS.map((which, i) => ({
                color: wheelDots(wheel)[i].color,
                name: [t.colors.dynamic.source, t.colors.preview.secondary, t.colors.preview.tertiary][i],
                disabled: !canSetBaseColor(wheel, which),
                onChange: (color, lock) => setWheel((d) => withBaseColor(d, which, color)),
                ...(which === 'source' && {
                  locked: !!wheel.sourceLocked,
                  onLock: (locked: boolean) => setWheel((d) => ({ ...d, sourceLocked: locked || undefined })),
                }),
              }))}
            />
          </Part>

          <Part name="ColorWheel" use={use.colorWheel}>
            <ColorWheel
              {...wheelColors()}
              dots={wheelDots(wheel).map((dot, i) => ({ ...dot, locked: !i && !!wheel.sourceLocked }))}
              disabled={wheel.sourceLocked}
              label={t.colors.dynamic.wheel}
              valueText={wheel.source}
              onMove={(x, y) => setWheel((d) => ({ ...d, source: wheelColor(x, y) }))}
            />
          </Part>

          <Part name="ChoiceRow, IconSwatches" use={use.choiceRow}>
            <Group>
              {iconPacks.slice(0, 2).map((x, i) => (
                <ChoiceRow
                  key={x.id}
                  selected={placement === (i ? 'list' : 'top')}
                  trailing={x.samples.length ? <IconSwatches icons={x.samples} label={t.library.iconPackSamples(x.name)} /> : undefined}
                  onClick={() => setPlacement(i ? 'list' : 'top')}
                  headline={x.name}
                  supporting={t.library.iconPackByline(x.author, x.license)}
                />
              ))}
            </Group>
          </Part>

          <Part name="Preview" use={use.preview}>
            <Preview>
              <SiteList expand>
                <SiteListItem expand headline={sample.foldOut}>
                  <p>
                    {sample.foldedText} <a href="/">{sample.link}</a>
                  </p>
                </SiteListItem>
              </SiteList>
            </Preview>
          </Part>
        </PartGroup>

        <FieldTypes env={env} />
      </PartsShown>
    </Screen>
  );
}
