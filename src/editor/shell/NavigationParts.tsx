import { Fragment } from 'react';
import {
  SiteButton,
  SiteExtendedFab,
  SiteFab,
  SiteDropdownMenu,
  SiteTextFieldMenu,
  SiteIconButton,
  SiteMenu,
  SiteMenuDivider,
  SiteMenuGroup,
  SiteMenuItem,
  SiteNavigationDrawer,
  SiteNavigationDrawerBack,
  SiteNavigationDrawerItem,
  SiteNavigationDrawerRow,
  SiteNavigationDrawerSection,
  SiteNavigationDrawerSubitem,
  SiteNavigationDrawerToggle,
  SiteSearch,
  SiteTab,
  SiteTabs,
  SiteAppBar,
  SiteAppBarTitle,
  extendedFabSizes,
  fabKinds,
  fabSizes,
} from '../../themeUi';
import { Example, named, Part } from '../components/PartsShown';
import { Preview } from '../components/Preview';
import { exampleImage } from '../screens/developer/examples';
import { t } from '../../i18n';

const say = t.parts.screens.navigation;
const [home, open, parent, contact] = say.pages;
const [sub, openSub] = say.subpages;
const [mail, account] = say.drawerSections;
const [backLabel] = say.drawerBack;
const [inbox, messages, favourites, trash, profile] = say.drawerItems;
const row = 'mo-editor-nav-row';
const eg = t.parts.screens.example;
const rows = t.parts.screens.rows;
const kinds = ['primary', 'secondary'] as const;
const bar = say.appBar;
const flexible = ['medium-flexible', 'large-flexible'] as const;
const viewIcons = ['house', 'confirmation_number', 'forum', 'call', 'location_on', 'videocam'];

const back = <SiteIconButton icon="arrow_back" label={bar.back} />;
const actions = (
  <>
    <SiteIconButton icon="favorite" label={bar.favourite} />
    <SiteIconButton icon="person" label={bar.profile} />
  </>
);
const search = (trailing?: boolean) => (
  <SiteSearch
    label={bar.search}
    backLabel={bar.back}
    clearLabel={bar.clear}
    emptyText={bar.empty}
    results={[]}
    trailing={trailing ? <SiteIconButton icon="person" label={bar.profile} /> : undefined}
  />
);

const menus = say.menus;
const colors = ['standard', 'vibrant'] as const;
const actionIcons = ['edit', 'content_copy', 'download', 'arrow_forward', 'delete'];

function menuActions() {
  const [edit, copy, download, move, remove] = menus.actions;
  return (
    <>
      <SiteMenuItem icon={actionIcons[0]} trailingSupporting={menus.shortcuts[0]}>
        {edit}
      </SiteMenuItem>
      <SiteMenuItem icon={actionIcons[1]} trailingSupporting={menus.shortcuts[1]}>
        {copy}
      </SiteMenuItem>
      <SiteMenuItem icon={actionIcons[2]} supporting={menus.download}>
        {download}
      </SiteMenuItem>
      <SiteMenuItem icon={actionIcons[3]} disabled>
        {move}
      </SiteMenuItem>
      <SiteMenuDivider />
      <SiteMenuItem checked>{menus.checks[0]}</SiteMenuItem>
      <SiteMenuItem checked={false}>{menus.checks[1]}</SiteMenuItem>
      <SiteMenuDivider />
      <SiteMenuItem icon={actionIcons[4]}>{remove}</SiteMenuItem>
    </>
  );
}

function groups(open?: boolean) {
  return (
    <>
      <SiteMenuGroup label={menus.view}>
        <SiteMenuItem checked>{menus.checks[0]}</SiteMenuItem>
        <SiteMenuItem checked={false}>{menus.checks[1]}</SiteMenuItem>
      </SiteMenuGroup>
      <SiteMenuGroup label={menus.sort}>
        <SiteMenuItem selected>{menus.sorts[0]}</SiteMenuItem>
        <SiteMenuItem selected={false}>{menus.sorts[1]}</SiteMenuItem>
      </SiteMenuGroup>
      <SiteMenuGroup>
        <SiteMenuItem
          icon="mail"
          open={open}
          submenu={menus.shares.map((name, i) => (
            <SiteMenuItem key={name} icon={['mail', 'call', 'content_copy'][i]}>
              {name}
            </SiteMenuItem>
          ))}
        >
          {menus.share}
        </SiteMenuItem>
      </SiteMenuGroup>
    </>
  );
}

export default function NavigationParts({ scrollSpecimens }: { scrollSpecimens?: boolean }) {
  return (
    <>
      <Part name="AppBar" m3="md.comp.app-bar" use={say.appBar.use}>
        {scrollSpecimens && (
          <>
            <SiteAppBar
              trackScroll
              scrollBehavior="Sticky"
              kind="small"
              headline={say.name}
              trailing={<SiteIconButton icon="menu" label={say.open} />}
            />
            <SiteAppBar
              scrollBehavior="Static"
              kind="small"
              centerAlignment="Center"
              containerColor="tertiary-container"
              center={<p>{bar.notice}</p>}
            />
            <SiteAppBar
              trackScroll
              scrollBehavior="Sticky"
              kind="large-flexible"
              leading={back}
              headline={bar.kinds['large-flexible']}
              subtitle={bar.subtitle}
              trailing={actions}
            />
          </>
        )}
        <Preview>
          <div className="mo-editor-nav-bars">
            {[false, true].map((stuck) => (
              <SiteAppBar
                key={String(stuck)}
                {...named(eg(stuck ? 2 : 1))}
                data-stuck={stuck || undefined}
                kind="small"
                headline={stuck ? say.stuck : say.name}
                trailing={<SiteIconButton icon="menu" label={say.open} />}
              />
            ))}
            <SiteAppBar
              {...named(eg(3))}
              kind="small"
              leading={<SiteIconButton icon="menu" label={say.open} />}
              center={search(true)}
              trailing={<SiteIconButton icon="favorite" label={bar.favourite} />}
            />
            <SiteAppBar {...named(eg(4))} kind="small" center={search()} />
            <SiteAppBar {...named(eg(5))} kind="small" leading={back} headline={bar.kinds.small} trailing={actions} />
            <SiteAppBar
              {...named(eg(6))}
              kind="small"
              leading={back}
              headline={bar.kinds.small}
              subtitle={bar.subtitle}
              trailing={actions}
            />
            <SiteAppBar
              {...named(eg(7))}
              kind="small"
              centerAlignment="Center"
              leading={back}
              headline={`${bar.kinds.small}, ${bar.center}`}
              subtitle={bar.subtitle}
              trailing={<SiteIconButton icon="person" label={bar.profile} />}
            />
            <SiteAppBar
              {...named(eg(8))}
              kind="small"
              centerAlignment="Trailing"
              leading={back}
              headline={`${bar.kinds.small}, ${bar.right}`}
              trailing={<SiteIconButton icon="person" label={bar.profile} />}
            />
            <SiteAppBar
              {...named(bar.title)}
              kind="small"
              leading={<SiteAppBarTitle href="" logo={{ src: exampleImage, alt: '' }} headline={say.name} subtitle={bar.subtitle} />}
              trailing={actions}
            />
            <SiteAppBar
              {...named(bar.tabs)}
              kind="small"
              centerAlignment="Center"
              center={
                <SiteTabs kind="primary" aria-label={bar.tabs}>
                  <SiteTab href="">{home}</SiteTab>
                  <SiteTab href="" selected>
                    {open}
                  </SiteTab>
                  <SiteTab href="">{contact}</SiteTab>
                </SiteTabs>
              }
            />
            <SiteAppBar
              {...named(bar.noticeName)}
              kind="small"
              centerAlignment="Center"
              containerColor="tertiary-container"
              center={<p>{bar.notice}</p>}
            />
            {(['primary-container', 'primary', 'surface-container-highest'] as const).map((color) => (
              <SiteAppBar
                key={color}
                {...named(`${bar.color}: ${t.text.sectionColors[color]}`)}
                kind="small"
                containerColor={color}
                leading={back}
                headline={bar.kinds.small}
                trailing={
                  <>
                    <SiteIconButton icon="person" label={bar.profile} />
                    <SiteButton icon="calendar_today">{say.book}</SiteButton>
                  </>
                }
              />
            ))}
            <SiteAppBar
              {...named(`${bar.color}, ${say.stuck}`)}
              data-stuck
              kind="small"
              containerColor="secondary-container"
              leading={back}
              center={search(true)}
              trailing={<SiteIconButton icon="favorite" label={bar.favourite} />}
            />
            {[
              { name: bar.progress.indeterminate, progress: {} },
              { name: bar.progress.partway, progress: { value: 0.4 } },
              { name: bar.progress.empty, progress: { value: 0 } },
              { name: bar.progress.reading, progress: { value: 0, reading: true } },
            ].map(({ name, progress }) => (
              <SiteAppBar
                key={name}
                {...named(name)}
                kind="small"
                leading={back}
                headline={bar.kinds.small}
                trailing={actions}
                progress={{ label: bar.progress.label, ...progress }}
              />
            ))}
            {flexible.map((kind) => (
              <Fragment key={kind}>
                <SiteAppBar
                  {...named(`${bar.kinds[kind]}, ${eg(1)}`)}
                  kind={kind}
                  leading={back}
                  headline={bar.kinds[kind]}
                  subtitle={bar.subtitle}
                  trailing={actions}
                />
                <SiteAppBar
                  {...named(`${bar.kinds[kind]}, ${eg(2)}`)}
                  kind={kind}
                  centerAlignment="Center"
                  leading={back}
                  headline={bar.long}
                  subtitle={bar.subtitle}
                  trailing={<SiteButton icon="calendar_today">{say.book}</SiteButton>}
                />
                <SiteAppBar
                  {...named(`${bar.kinds[kind]}, ${eg(3)}`)}
                  kind={kind}
                  collapsed
                  leading={back}
                  headline={`${bar.kinds[kind]}, ${bar.collapsed}`}
                  subtitle={bar.subtitle}
                  trailing={actions}
                />
              </Fragment>
            ))}
          </div>
        </Preview>
      </Part>
      <Part name="Menu" m3="md.comp.menu" use={say.menu}>
        <Preview>
          <div className="mo-editor-nav-menus">
            <SiteMenu>
              <SiteMenuItem href="">{home}</SiteMenuItem>
              <SiteMenuItem href="" selected>
                {open}
              </SiteMenuItem>
              <SiteMenuItem href="">{contact}</SiteMenuItem>
            </SiteMenu>
            {colors.map((color) => (
              <SiteMenu key={color} color={color} aria-label={menus[color]}>
                {menuActions()}
              </SiteMenu>
            ))}
            {colors.map((color) => (
              <SiteMenu key={color} color={color} aria-label={`${menus.gap} · ${menus[color]}`}>
                {groups()}
              </SiteMenu>
            ))}
            <SiteMenu groups="divider" aria-label={menus.divider}>
              {groups()}
            </SiteMenu>
            <div className="mo-editor-nav-menu-share">
              <SiteMenu aria-label={menus.share}>{groups(true)}</SiteMenu>
            </div>
          </div>
        </Preview>
      </Part>
      <Part name="DropdownMenu" m3="md.comp.menu" use={say.dropdownMenu}>
        <Preview>
          <div className="mo-editor-nav-menus-tall">
            <Example label={eg(1)} flat>
              <SiteDropdownMenu label={menus.more}>{menuActions()}</SiteDropdownMenu>
            </Example>
            <Example label={eg(2)} flat>
              <SiteDropdownMenu label={menus.more} iconButton icon="menu">
                {groups()}
              </SiteDropdownMenu>
            </Example>
            {colors.map((color) => (
              <Example key={color} label={`${eg(3)}, ${color}`} flat>
                <SiteDropdownMenu label={menus.more} kind={color === 'vibrant' ? 'filled' : 'outlined'} color={color} open>
                  {menuActions()}
                </SiteDropdownMenu>
              </Example>
            ))}
          </div>
        </Preview>
      </Part>
      <Part name="ExposedDropdownMenu" m3="md.comp.select" use={say.exposedDropdownMenu}>
        <Preview>
          <div className="mo-editor-nav-fields">
            {(['outlined', 'filled'] as const).map((kind) => {
              const options = menus.options.map((label, i) => ({ value: String(i), label, disabled: i === 3 }));
              return (
                <div key={kind} className="mo-editor-nav-field-pair" aria-label={menus.kinds[kind]} role="group">
                  <Example label={eg(1)} flat>
                    <SiteTextFieldMenu kind={kind} label={menus.field} options={options} />
                  </Example>
                  <Example label={eg(2)} flat>
                    <SiteTextFieldMenu kind={kind} label={menus.field} options={options} value="1" />
                  </Example>
                  <Example label={eg(3)} flat>
                    <SiteTextFieldMenu kind={kind} label={menus.field} options={options} value="0" supporting={menus.supporting} />
                  </Example>
                  <Example label={eg(4)} flat>
                    <SiteTextFieldMenu kind={kind} label={menus.field} options={options} error={menus.error} />
                  </Example>
                  <Example label={eg(5)} flat>
                    <SiteTextFieldMenu kind={kind} label={menus.field} options={options} value="2" disabled />
                  </Example>
                </div>
              );
            })}
          </div>
        </Preview>
      </Part>
      <Part name="NavigationDrawer" m3="md.comp.navigation-drawer" use={say.navigationDrawer}>
        <Preview>
          <div className="mo-editor-nav-drawers">
            <SiteNavigationDrawer>
              <SiteNavigationDrawerRow>
                <SiteNavigationDrawerItem href="">{home}</SiteNavigationDrawerItem>
              </SiteNavigationDrawerRow>
              <SiteNavigationDrawerRow data-active="">
                <SiteNavigationDrawerItem href="" active>
                  {parent}
                </SiteNavigationDrawerItem>
                <SiteNavigationDrawerToggle label={parent} expanded />
              </SiteNavigationDrawerRow>
              <SiteNavigationDrawerSubitem href="">{sub}</SiteNavigationDrawerSubitem>
              <SiteNavigationDrawerSubitem href="" active>
                {openSub}
              </SiteNavigationDrawerSubitem>
              <SiteNavigationDrawerRow>
                <SiteNavigationDrawerItem href="">{contact}</SiteNavigationDrawerItem>
                <SiteNavigationDrawerToggle label={contact} expanded={false} />
              </SiteNavigationDrawerRow>
            </SiteNavigationDrawer>
            <SiteNavigationDrawer variant="standard">
              <SiteNavigationDrawerSection label={mail}>
                <SiteNavigationDrawerItem href="" icon="mail" badge={24} active>
                  {inbox}
                </SiteNavigationDrawerItem>
                <SiteNavigationDrawerItem href="" icon="forum" badge={3}>
                  {messages}
                </SiteNavigationDrawerItem>
                <SiteNavigationDrawerItem href="" icon="favorite">
                  {favourites}
                </SiteNavigationDrawerItem>
                <SiteNavigationDrawerItem href="" icon="delete">
                  {trash}
                </SiteNavigationDrawerItem>
              </SiteNavigationDrawerSection>
              <SiteNavigationDrawerSection label={account}>
                <SiteNavigationDrawerItem href="" icon="person">
                  {profile}
                </SiteNavigationDrawerItem>
              </SiteNavigationDrawerSection>
            </SiteNavigationDrawer>
            <SiteNavigationDrawer variant="standard">
              <SiteNavigationDrawerItem icon="mail" trailing="arrow_forward" active>
                {mail}
              </SiteNavigationDrawerItem>
              <SiteNavigationDrawerItem icon="person" trailing="arrow_forward">
                {account}
              </SiteNavigationDrawerItem>
            </SiteNavigationDrawer>
            <SiteNavigationDrawer variant="standard">
              <SiteNavigationDrawerBack label={backLabel} />
              <SiteNavigationDrawerItem href="" icon="mail" badge={24} active>
                {inbox}
              </SiteNavigationDrawerItem>
              <SiteNavigationDrawerItem href="" icon="forum">
                {messages}
              </SiteNavigationDrawerItem>
            </SiteNavigationDrawer>
          </div>
        </Preview>
      </Part>
      <Part name="Tabs" m3="md.comp.tabs" use={say.tabs}>
        <Preview>
          <div className="mo-editor-nav-tabs">
            <SiteTabs aria-label={say.viewList}>
              <SiteTab href="">{home}</SiteTab>
              <SiteTab href="" selected>
                {open}
              </SiteTab>
              <SiteTab href="">{contact}</SiteTab>
            </SiteTabs>
            <SiteTabs kind="primary" scrollable={false}>
              {say.views.slice(0, 3).map((view, i) => (
                <SiteTab key={view} href="" icon={viewIcons[i]} selected={i === 0} badge={i === 2 ? 3 : undefined}>
                  {view}
                </SiteTab>
              ))}
            </SiteTabs>
            <SiteTabs aria-label={say.viewList} kind="primary" inline>
              {say.views.map((view, i) => (
                <SiteTab key={view} href="" icon={viewIcons[i]} selected={i === 1} badge={i === 2 ? true : undefined}>
                  {view}
                </SiteTab>
              ))}
            </SiteTabs>
            <SiteTabs aria-label={say.viewList} kind="primary">
              {say.views.map((view, i) => (
                <SiteTab key={view} href="" selected={i === 2}>
                  {view}
                </SiteTab>
              ))}
            </SiteTabs>
            <SiteTabs kind="secondary" scrollable={false}>
              {say.views.slice(0, 3).map((view, i) => (
                <SiteTab key={view} href="" selected={i === 0} badge={i === 2 ? 12 : undefined}>
                  {view}
                </SiteTab>
              ))}
            </SiteTabs>
            <SiteTabs kind="secondary" label={say.viewList}>
              {say.views.map((view, i) => (
                <SiteTab key={view} icon={viewIcons[i]} selected={i === 1} disabled={i === say.views.length - 1}>
                  {view}
                </SiteTab>
              ))}
            </SiteTabs>
          </div>
        </Preview>
      </Part>
      <Part name="Fab" m3="md.comp.fab" use={say.fab}>
        <Preview>
          <div className="mo-editor-nav-fields">
            <div className={row} {...named(rows.kinds)}>
              {fabKinds.map((k) => (
                <SiteFab key={k} kind={k} icon="calendar_today" label={say.kinds[k]} title={say.kinds[k]} />
              ))}
            </div>
            <div className={row} {...named(rows.sizes)}>
              {fabSizes.map((size) => (
                <SiteFab key={size} size={size} icon="calendar_today" label={say.sizes[size]} title={say.sizes[size]} />
              ))}
            </div>
            <div className={row} {...named(eg(3))}>
              {fabKinds.map((k) => (
                <SiteExtendedFab key={k} kind={k} icon="calendar_today" label={say.kinds[k]} />
              ))}
            </div>
            <div className={row} {...named(eg(4))}>
              {extendedFabSizes.map((size) => (
                <Example key={size} label={say.extendedSizes[size]} flat>
                  <SiteExtendedFab size={size} icon="calendar_today" label={say.book} title={say.extendedSizes[size]} />
                </Example>
              ))}
            </div>
            <div className={row} {...named(eg(5))}>
              {extendedFabSizes.map((size) => (
                <Example key={size} label={`${say.extendedSizes[size]}, ${eg(2)}`} flat>
                  <SiteExtendedFab size={size} icon="calendar_today" label={say.book} title={say.extendedSizes[size]} collapsed />
                </Example>
              ))}
            </div>
          </div>
        </Preview>
      </Part>
    </>
  );
}
