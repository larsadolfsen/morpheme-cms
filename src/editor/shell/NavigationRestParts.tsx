import {
  SiteFab,
  SiteIconButton,
  SiteList,
  SiteListItem,
  SiteNavigationBar,
  SiteNavigationBarItem,
  SiteNavigationRail,
  SiteNavigationRailBack,
  SiteNavigationRailHeadline,
  SiteNavigationRailItem,
  SiteNavigationRailSection,
  SiteSearch,
  SiteSearchView,
  SiteToolbar,
  SiteButton,
} from '../../themeUi';
import { useEffect, useId, useRef, useState } from 'react';
import { Example, Part } from '../components/PartsShown';
import { SearchBarButton } from '@theme/ui/Search';
import navigationRail from '@theme/ui/navigationRail.script';
import { Preview } from '../components/Preview';
import { SupportingText } from '../../ui';
import Button from '@theme/ui/Button';
import { t } from '../../i18n';

const say = t.parts.screens.navigationRest;
const eg = t.parts.screens.example;
const icons = ['house', 'search', 'forum', 'person'];
const actions = ['edit', 'favorite', 'content_copy', 'delete'];
const colors = ['standard', 'vibrant'] as const;

function Destinations({ rail }: { rail?: boolean }) {
  const Item = rail ? SiteNavigationRailItem : SiteNavigationBarItem;
  return (
    <>
      {say.destinations.map((label, i) => (
        <Item key={label} href="" icon={icons[i]} label={label} selected={i === 0} badge={i === 2 ? 3 : i === 3 ? true : undefined} />
      ))}
    </>
  );
}

function FoldOutRailExample() {
  const [folded, setFolded] = useState(true);
  return (
    <SiteNavigationRail label={say.name} menuLabel={say.menu} expanded>
      <SiteNavigationRailItem href="" icon={icons[0]} label={say.destinations[0]} />
      <SiteList expand>
        <SiteListItem
          expand
          expandOpen={folded}
          expandToggle={{ label: say.foldLabel, onToggle: () => setFolded(!folded), row: true }}
          leadingIcon={icons[2]}
          headline={say.destinations[2]}
        >
          <SiteList>
            {say.levelItems.map((label) => (
              <SiteListItem key={label} href="" headline={label} />
            ))}
          </SiteList>
        </SiteListItem>
      </SiteList>
    </SiteNavigationRail>
  );
}

function ModalRailExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{say.openModal}</Button>
      <SiteNavigationRail label={say.name} menuLabel={say.menu} expanded={open} onExpandedChange={setOpen} modality="modal">
        {say.destinations.map((label, i) => (
          <SiteNavigationRailItem key={label} icon={icons[i]} label={label} selected={i === 0} onClick={() => setOpen(false)} />
        ))}
      </SiteNavigationRail>
    </>
  );
}

function SearchViewExample({ kind }: { kind?: 'divided' }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<string | undefined>('0');
  const groupsFor = (text: string) => {
    const q = text.trim().toLocaleLowerCase();
    return say.viewGroups.map((label, g) => ({
      id: String(g),
      label,
      items: say.viewItems
        .map((item, i) => ({ ...item, id: String(i), group: i < 2 ? 0 : 1 }))
        .filter((item) => item.group === g && (!q || item.headline.toLocaleLowerCase().includes(q))),
    }));
  };
  const groups = groupsFor(query);
  const count = groups.reduce((n, g) => n + g.items.length, 0);
  const change = (value: string) => {
    setQuery(value);
    setActive(groupsFor(value).flatMap((g) => g.items)[0]?.id);
  };
  return (
    <>
      <Button onClick={() => (change(''), setOpen(true))}>{kind ? say.viewOpenDivided : say.viewOpen}</Button>
      <SiteSearchView
        kind={kind}
        open={open}
        onClose={() => setOpen(false)}
        label={say.searchLabel}
        backLabel={say.back}
        clearLabel={say.clear}
        emptyText={say.empty}
        liveText={count ? say.viewCount(count) : say.empty}
        query={query}
        onQueryChange={change}
        groups={groups}
        activeId={active}
        onActiveChange={setActive}
        onActivate={() => setOpen(false)}
      />
    </>
  );
}

function AdaptiveRailExample() {
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => navigationRail(root.current!), []);
  return (
    <div ref={root}>
      <SiteIconButton icon="menu" label={say.openRail} aria-controls={id} aria-expanded="false" data-navigation-rail-menu="" />
      <SiteNavigationRail
        id={id}
        label={say.name}
        menuLabel={say.menu}
        modality="adaptive"
        expandedBehavior="hide"
        header={<SiteNavigationRailHeadline>{say.name}</SiteNavigationRailHeadline>}
        levels={[
          {
            id: 'messages',
            headline: say.levelHeadline,
            backLabel: say.levelBack,
            items: say.levelItems.map((label, i) => <SiteNavigationRailItem key={label} href="" label={label} newTab={i === 2} />),
          },
        ]}
      >
        <SiteNavigationRailItem href="" icon={icons[0]} label={say.destinations[0]} selected />
        <SiteNavigationRailItem icon={icons[2]} label={say.destinations[2]} opens="messages" aria-label={say.levelOpens} />
      </SiteNavigationRail>
    </div>
  );
}

export default function NavigationRestParts() {
  return (
    <>
      <Part name="NavigationBar" m3="md.comp.navigation-bar" use={say.navigationBar}>
        <Preview>
          <div className="mo-editor-nav-demo">
            <div className="mo-editor-nav-demo-narrow">
              <SiteNavigationBar label={say.name}>
                <Destinations />
              </SiteNavigationBar>
            </div>
            <SiteNavigationBar label={say.name} iconPosition="start">
              <Destinations />
            </SiteNavigationBar>
            <SiteNavigationBar label={say.name} iconPosition="auto">
              <Destinations />
            </SiteNavigationBar>
          </div>
        </Preview>
      </Part>
      <Part name="NavigationRail" m3="md.comp.navigation-rail" use={say.navigationRail}>
        <Preview>
          <div className="mo-editor-nav-demo">
            <div className="mo-row mo-row-wrap mo-row-start">
              {[false, true].map((expanded) => (
                <Example label={eg(1)} flat>
                  <SiteNavigationRail
                    key={String(expanded)}
                    label={say.name}
                    menuLabel={say.menu}
                    expanded={expanded}
                    fab={{ icon: 'edit', label: say.compose }}
                  >
                    <Destinations rail />
                  </SiteNavigationRail>
                </Example>
              ))}
            </div>
            <div className="mo-row mo-row-wrap mo-row-start">
              {[false, true].map((expanded) => (
                <Example label={eg(2)} flat>
                  <SiteNavigationRail key={String(expanded)} label={say.name} menuLabel={say.menu} expanded={expanded}>
                    {say.sections.map((section, s) => (
                      <SiteNavigationRailSection key={section} label={section}>
                        {say.destinations.slice(s * 2, s * 2 + 2).map((label, i) => (
                          <SiteNavigationRailItem
                            key={label}
                            href=""
                            icon={icons[s * 2 + i]}
                            label={label}
                            selected={s + i === 0}
                            trailingSupporting={(s * 2 + i + 1) * 4}
                          />
                        ))}
                      </SiteNavigationRailSection>
                    ))}
                  </SiteNavigationRail>
                </Example>
              ))}
            </div>
            <div className="mo-row mo-row-wrap mo-row-start">
              <Example label={eg(6)} flat>
                <SiteNavigationRail label={say.name} menuLabel={say.menu} expanded header={<span>{say.name}</span>}>
                  <SiteNavigationRailItem href="" icon={icons[0]} label={say.destinations[0]} selected />
                  <SiteNavigationRailItem
                    icon={icons[2]}
                    label={say.destinations[2]}
                    trailing="keyboard_arrow_right"
                    aria-label={say.levelOpens}
                  />
                </SiteNavigationRail>
              </Example>
              <Example label={eg(7)} flat>
                <SiteNavigationRail
                  label={say.name}
                  menuLabel={say.menu}
                  expanded
                  header={
                    <>
                      <SiteNavigationRailBack label={say.levelBack} onClick={() => undefined} />
                      <SiteNavigationRailHeadline href="">{say.levelHeadline}</SiteNavigationRailHeadline>
                    </>
                  }
                >
                  {say.levelItems.map((label, i) => (
                    <SiteNavigationRailItem key={label} href="" icon={icons[2]} label={label} selected={i === 0} />
                  ))}
                </SiteNavigationRail>
              </Example>
              <Example label={eg(8)} flat>
                <FoldOutRailExample />
              </Example>
            </div>
            <Example label={eg(9)} flat>
              <ModalRailExample />
            </Example>
            <Example label={eg(10)} flat>
              <AdaptiveRailExample />
            </Example>
            <div className="mo-editor-nav-rail-frame">
              <Example label={eg(3)} flat>
                <SiteNavigationRail
                  label={say.name}
                  menuLabel={say.menu}
                  expanded
                  modality="modal"
                  fab={{ icon: 'edit', label: say.compose }}
                >
                  <Destinations rail />
                </SiteNavigationRail>
              </Example>
              <SupportingText medium className="mo-editor-nav-note">
                {say.content}
              </SupportingText>
            </div>
            <div className="mo-editor-nav-demo">
              <div className="mo-editor-nav-rail-row">
                <Example label={eg(4)} flat>
                  <SiteNavigationRail id="parts-navigation-rail-hidden" label={say.name} menuLabel={say.menu} expandedBehavior="hide">
                    <Destinations rail />
                  </SiteNavigationRail>
                </Example>
                <div className="mo-editor-nav-rail-actions">
                  <SiteIconButton
                    icon="menu"
                    label={say.openRail}
                    aria-controls="parts-navigation-rail-hidden"
                    aria-expanded="false"
                    data-navigation-rail-menu=""
                  />
                  <SupportingText medium className="mo-editor-nav-note">
                    {say.content}
                  </SupportingText>
                </div>
              </div>
              <div className="mo-editor-nav-rail-row">
                <Example label={eg(5)} flat>
                  <SiteNavigationRail label={say.name} menuLabel={say.menu} expanded expandedBehavior="hide">
                    <Destinations rail />
                  </SiteNavigationRail>
                </Example>
                <SupportingText medium className="mo-editor-nav-note">
                  {say.content}
                </SupportingText>
              </div>
            </div>
          </div>
        </Preview>
      </Part>
      <Part name="Search" m3="md.comp.search" use={say.search}>
        <Preview>
          <div className="mo-editor-nav-search-demo">
            <Example label={eg(1)}>
              <SiteSearch
                label={say.searchLabel}
                backLabel={say.back}
                clearLabel={say.clear}
                emptyText={say.empty}
                results={[]}
                trailing={<SiteIconButton icon="person" label={say.destinations[3]} />}
              />
            </Example>
            <Example label={eg(2)}>
              <SiteSearch
                label={say.searchLabel}
                backLabel={say.back}
                clearLabel={say.clear}
                emptyText={say.empty}
                open
                query={say.query}
                results={say.results.map((r, i) => ({
                  href: '',
                  headline: r.headline,
                  supporting: r.supporting,
                  icon: i ? 'menu_book' : 'schedule',
                }))}
              />
            </Example>
            <SearchViewExample />
            <Example label={say.divided}>
              <SiteSearch
                kind="divided"
                label={say.searchLabel}
                backLabel={say.back}
                clearLabel={say.clear}
                emptyText={say.empty}
                open
                query={say.query}
                results={say.results.map((r, i) => ({
                  href: '',
                  headline: r.headline,
                  supporting: r.supporting,
                  icon: i ? 'menu_book' : 'schedule',
                }))}
              />
            </Example>
            <SearchViewExample kind="divided" />
            <SearchBarButton label={say.searchLabel} aria-expanded={false} aria-keyshortcuts="Control+K" />
          </div>
        </Preview>
      </Part>
      <Part name="Toolbar" m3="md.comp.toolbar" use={say.toolbar}>
        <Preview>
          <div className="mo-editor-nav-demo">
            <div className="mo-editor-nav-colors">
              {colors.map((color) => (
                <SiteToolbar key={color} label={say.colors[color]} color={color}>
                  {actions.map((icon, i) => (
                    <SiteIconButton key={icon} icon={icon} label={say.actions[i]} />
                  ))}
                </SiteToolbar>
              ))}
              <SiteToolbar label={say.withPrimary} primary={<SiteIconButton icon="add" label={say.compose} kind="filled" shape="square" />}>
                {actions.slice(0, 4).map((icon, i) => (
                  <SiteIconButton key={icon} icon={icon} label={say.actions[i]} />
                ))}
              </SiteToolbar>
              <SiteToolbar label={say.bar}>
                <SiteButton href="" icon="calendar_today">
                  {say.book}
                </SiteButton>
                <SiteButton href="" kind="outlined" icon="call">
                  {say.call}
                </SiteButton>
              </SiteToolbar>
            </div>
            <div className="mo-editor-nav-color-row">
              {colors.map((color) => (
                <SiteToolbar key={color} label={say.colors[color]} kind="floating" color={color}>
                  {actions.map((icon, i) => (
                    <SiteIconButton key={icon} icon={icon} label={say.actions[i]} aria-pressed={i === 0} />
                  ))}
                </SiteToolbar>
              ))}
              {colors.map((color) => (
                <SiteToolbar key={color} label={`${say.vertical}: ${say.colors[color]}`} kind="floating" color={color} vertical>
                  {actions.slice(0, 3).map((icon, i) => (
                    <SiteIconButton key={icon} icon={icon} label={say.actions[i]} />
                  ))}
                </SiteToolbar>
              ))}
            </div>
            <div className="mo-editor-nav-color-row-wide">
              {colors.map((color) => (
                <Example key={color} label={`${say.withFab}: ${say.colors[color]}`} flat>
                  <SiteToolbar
                    label={`${say.withFab}: ${say.colors[color]}`}
                    kind="floating"
                    color={color}
                    fab={<SiteFab icon="edit" label={say.compose} kind={color === 'vibrant' ? 'primary' : 'secondary'} />}
                  >
                    {actions.slice(1).map((icon, i) => (
                      <SiteIconButton key={icon} icon={icon} label={say.actions[i + 1]} />
                    ))}
                  </SiteToolbar>
                </Example>
              ))}
              <Example label={`${say.withFab}: ${say.vertical}`} flat>
                <SiteToolbar
                  label={`${say.withFab}: ${say.vertical}`}
                  kind="floating"
                  vertical
                  fab={<SiteFab icon="edit" label={say.compose} kind="secondary" />}
                >
                  {actions.slice(1).map((icon, i) => (
                    <SiteIconButton key={icon} icon={icon} label={say.actions[i + 1]} />
                  ))}
                </SiteToolbar>
              </Example>
              <Example label={say.collapsed} flat>
                <SiteToolbar label={say.collapsed} kind="floating" expanded={false} fab={<SiteFab icon="edit" label={say.compose} />}>
                  {actions.slice(1).map((icon, i) => (
                    <SiteIconButton key={icon} icon={icon} label={say.actions[i + 1]} />
                  ))}
                </SiteToolbar>
              </Example>
            </div>
          </div>
        </Preview>
      </Part>
    </>
  );
}
