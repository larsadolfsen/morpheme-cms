import Screen from './Screen';
import { SiteAppBar, SiteIconButton, SiteSearch } from './themeUi';
import { ListItem, TextField, segmentedListClass } from './ui';
import { materialIcon } from './icon';
import { t } from './i18n';

const say = t.parts.screens.searchSketch;
const back = { href: '#developer/parts', label: t.common.parts.editorParts };

const searchBlock = (label: string, trailing?: boolean) => (
  <SiteSearch
    label={label}
    backLabel={say.back}
    clearLabel={say.clear}
    emptyText={say.empty}
    results={[]}
    trailing={trailing ? <SiteIconButton icon="call" label="Call" /> : undefined}
  />
);

export default function SearchSketch() {
  return (
    <Screen title={say.title} back={back}>
      <div className="mo-editor-search-sketch">
        <p>{say.intro}</p>

        <section aria-labelledby="search-sketch-site">
          <h2 id="search-sketch-site" className="mo-type-title-medium">
            {say.siteTitle}
          </h2>
          <p>{say.siteIntro}</p>
          <p className="mo-type-label-large">{say.searchBar}</p>
          <SiteAppBar kind="search" leading={<SiteIconButton icon="menu" label={say.menu} />} search={searchBlock(say.search, true)} />
          <p className="mo-type-label-large">{say.small}</p>
          <SiteAppBar
            kind="small"
            leading={<SiteIconButton icon="menu" label={say.menu} />}
            headline={say.siteName}
            trailing={<SiteIconButton icon="search" label={say.search} aria-haspopup="dialog" />}
          />
        </section>

        <section aria-labelledby="search-sketch-editor">
          <h2 id="search-sketch-editor" className="mo-type-title-medium">
            {say.editorTitle}
          </h2>
          <p>{say.editorIntro}</p>
          <SiteAppBar
            kind="search"
            leading={<SiteIconButton icon="menu" label={say.menu} />}
            search={searchBlock(say.editorSearch)}
            trailing={
              <>
                <SiteIconButton icon="save" label={say.save} />
                <SiteIconButton icon="publish" label={say.publish} />
              </>
            }
          />
        </section>

        <section aria-labelledby="search-sketch-add">
          <h2 id="search-sketch-add" className="mo-type-title-medium">
            {say.addTitle}
          </h2>
          <p>{say.addIntro}</p>
          <SiteAppBar
            kind="small"
            leading={<SiteIconButton icon="menu" label={say.menu} />}
            headline={say.siteName}
            trailing={<SiteIconButton icon="add" label={say.add} aria-expanded="true" />}
          />
          <ul className={segmentedListClass} aria-label={say.add}>
            <ListItem icon={materialIcon('call')} headline={say.addButtons} supporting={say.addButtonsSupporting} />
            <ListItem icon={materialIcon('search')} headline={say.addSearch} supporting={say.addSearchSupporting} />
          </ul>
          <h3 className="mo-type-title-small">{say.settings}</h3>
          <TextField label={say.hint} hint={say.hintSupporting} defaultValue={say.search} />
          <TextField label={say.results} hint={say.resultsSupporting} defaultValue="/search/" />
        </section>
      </div>
    </Screen>
  );
}
