import type { ReactNode } from 'react';
import {
  SiteBottomSheet,
  SiteButton,
  SiteCard,
  SiteCarousel,
  SiteCheckbox,
  SiteDataTable,
  SiteDialog,
  SiteImage,
  SiteStep,
  SiteSteps,
  SiteVideo,
} from '../../../themeUi';
import ModalSheetSample from '../../../ModalSheetSample';
import FullScreenDialogSample from '../../../FullScreenDialogSample';
import { named, Part } from '../../components/PartsShown';
import { Preview } from '../../components/Preview';
import { exampleImage } from './examples';
import { t } from '../../../i18n';

const say = t.parts.screens.containment;
const numbers = [1, 2, 3, 4, 5, 6];

function Shown({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mo-editor-contain-example" {...named(label)}>
      <p className="mo-typescale-body-medium mo-editor-parts-label">{label}</p>
      {children}
    </div>
  );
}

function Image({ n }: { n: number }) {
  return (
    <span className="mo-block-carousel__item">
      <span className="mo-block-carousel__item-media">
        <img src={exampleImage} alt="" />
      </span>
      <span className="mo-block-carousel__item-label" data-carousel-fade="0.5 8" data-carousel-inset="1rem">
        <span className="mo-block-carousel__item-title" data-carousel-fade="0.1 10">
          {say.image(n)}
        </span>
      </span>
    </span>
  );
}

function Dialogs() {
  const actions = (
    <>
      <SiteButton kind="text">{say.cancel}</SiteButton>
      <SiteButton>{say.accept}</SiteButton>
    </>
  );
  return (
    <div className="mo-editor-contain-dialogs">
      <Shown label={say.dialogKinds.basic}>
        <SiteDialog headline={say.heading} supportingText={say.text} actions={actions} />
      </Shown>
      <Shown label={say.dialogKinds.icon}>
        <SiteDialog icon="info" headline={say.heading} supportingText={say.text} divider actions={actions}>
          <div className="mo-editor-contain-choices">
            {say.choices.map((c, i) => (
              <SiteCheckbox key={c} label={c} checked={i === 0} />
            ))}
          </div>
        </SiteDialog>
      </Shown>
      <Shown label={say.dialogKinds.fullScreen}>
        <FullScreenDialogSample />
      </Shown>
      <Shown label={say.dialogKinds.container}>
        <SiteDialog headline={say.heading} supportingText={say.text} />
      </Shown>
    </div>
  );
}

function BottomSheets() {
  const frame = (label: string, sheet: ReactNode) => (
    <Shown label={label}>
      <div className="mo-editor-contain-frame">
        <p className="mo-editor-contain-page">{say.page}</p>
        {sheet}
      </div>
    </Shown>
  );
  const texts = (count: number) =>
    Array.from({ length: count }, (_, i) => (
      <p key={i + 1} className="mo-editor-contain-sheet-text">
        {say.text}
      </p>
    ));
  const standard = (state: 'collapsed' | 'half-expanded' | 'expanded', label: string) =>
    frame(
      label,
      <SiteBottomSheet
        kind="standard"
        state={state}
        headline={say.heading}
        supportingText={say.sheetText}
        peek={say.sheetPeek}
        dragHandleLabel={say.dragHandle}
      >
        {texts(4)}
      </SiteBottomSheet>,
    );
  return (
    <div className="mo-editor-contain-dialogs">
      <Shown label={say.sheetKinds.modal}>
        <ModalSheetSample />
      </Shown>
      <Shown label={say.sheetKinds.modalSideSheet}>
        <ModalSheetSample wide="side-sheet" label={say.openSideSheet} />
      </Shown>
      <Shown label={say.sheetKinds.modalSheet}>
        <ModalSheetSample wide="sheet" label={say.openWideSheet} />
      </Shown>
      {standard('collapsed', say.sheetKinds.collapsed)}
      {standard('half-expanded', say.sheetKinds.halfExpanded)}
      {standard('expanded', say.sheetKinds.expanded)}
      {frame(
        say.sheetKinds.wideSheet,
        <SiteBottomSheet
          kind="standard"
          wide="sheet"
          headline={say.heading}
          supportingText={say.sheetText}
          dragHandleLabel={say.dragHandle}
        >
          {texts(4)}
        </SiteBottomSheet>,
      )}
      {frame(
        say.sheetKinds.fixed,
        <SiteBottomSheet kind="standard" states={['expanded']} dragHandle={false} label={say.sheetLabel}>
          <p className="mo-editor-contain-text">{say.text}</p>
        </SiteBottomSheet>,
      )}
      {frame(
        say.sheetKinds.resizeButton,
        <SiteBottomSheet kind="standard" headline={say.heading} dragHandle={false} resizeLabel={say.resize}>
          {texts(4)}
        </SiteBottomSheet>,
      )}
      {frame(
        say.sheetKinds.collapseButton,
        <SiteBottomSheet
          kind="standard"
          state="expanded"
          headline={say.heading}
          dragHandleLabel={say.dragHandle}
          collapseLabel={say.collapse}
        >
          {texts(12)}
        </SiteBottomSheet>,
      )}
    </div>
  );
}

function Carousels() {
  const images = (layout: 'multi-browse' | 'hero' | 'full-screen', alignment?: 'center') => (
    <SiteCarousel
      layout={layout}
      alignment={alignment}
      label={say.roleDescription}
      roleDescription={say.roleDescription}
      itemRoleDescription={say.item}
      items={numbers.map((n) => ({ key: String(n), label: say.image(n), content: <Image n={n} /> }))}
      indicatorLabels={numbers.map((n) => say.showImage(n))}
    />
  );
  return (
    <div className="mo-editor-contain-layouts">
      <Shown label={say.layouts.uncontained}>
        <SiteCarousel
          label={say.roleDescription}
          roleDescription={say.roleDescription}
          itemRoleDescription={say.item}
          items={numbers.slice(0, 5).map((n) => ({
            key: String(n),
            label: say.card(n),
            content: <SiteCard kind="outlined" headline={say.card(n)} supporting={say.text} className="mo-editor-contain-panel" />,
          }))}
          indicatorLabels={numbers.slice(0, 5).map((n) => say.show(n))}
        />
      </Shown>
      <Shown label={say.layouts.narrow}>
        <div className="mo-editor-contain-carousel">
          <SiteCarousel
            label={say.roleDescription}
            roleDescription={say.roleDescription}
            itemRoleDescription={say.item}
            items={numbers.slice(0, 5).map((n) => ({
              key: String(n),
              label: say.card(n),
              content: <SiteCard kind="outlined" headline={say.card(n)} supporting={say.text} className="mo-editor-contain-panel" />,
            }))}
            indicatorLabels={numbers.slice(0, 5).map((n) => say.show(n))}
          />
        </div>
      </Shown>
      <Shown label={say.layouts.multiAspect}>
        <SiteCarousel
          layout="multi-aspect-ratio"
          label={say.roleDescription}
          roleDescription={say.roleDescription}
          itemRoleDescription={say.item}
          items={numbers.map((n) => ({
            key: String(n),
            label: say.image(n),
            aspect: [16 / 9, 9 / 16, 1, 3 / 4][(n - 1) % 4],
            focusable: true,
            content: <Image n={n} />,
          }))}
        />
      </Shown>
      <Shown label={say.layouts.multiBrowse}>{images('multi-browse')}</Shown>
      <Shown label={say.layouts.hero}>{images('hero')}</Shown>
      <Shown label={say.layouts.heroCenter}>{images('hero', 'center')}</Shown>
      <Shown label={say.layouts.fullScreen}>{images('full-screen')}</Shown>
    </div>
  );
}

function Videos() {
  const video = { href: 'https://www.youtube.com/', player: '', title: say.heading };
  return (
    <>
      <Shown label={say.videoKinds.image}>
        <SiteVideo {...video} still={{ src: exampleImage }} />
      </Shown>
      <Shown label={say.videoKinds.noImage}>
        <SiteVideo {...video} still={null} />
      </Shown>
    </>
  );
}

function Images() {
  const image = { src: exampleImage, alt: say.heading, width: 640, height: 400 };
  return (
    <>
      <Shown label={say.imageKinds.whole}>
        <SiteImage image={image} />
      </Shown>
      <Shown label={say.imageKinds.shape}>
        <SiteImage image={image} ratio="1 / 1" />
      </Shown>
      <Shown label={say.imageKinds.crop}>
        <SiteImage image={{ ...image, crop: [50, 10, 50, 50] }} ratio="16 / 10" />
      </Shown>
    </>
  );
}

function DataTables() {
  const table = { header: say.dataTableHeader, rows: say.dataTableRows, align: ['left', 'left', 'right'] as const };
  return (
    <>
      <Shown label={say.dataTableKinds.header}>
        <SiteDataTable {...table} label={say.dataTableKinds.header} />
      </Shown>
      <Shown label={say.dataTableKinds.striped}>
        <SiteDataTable {...table} striped label={say.dataTableKinds.striped} />
      </Shown>
    </>
  );
}

export default function ContainmentParts() {
  return (
    <>
      <Part name="Dialog" m3="md.comp.dialog" use={say.dialog}>
        <Preview>
          <Dialogs />
        </Preview>
      </Part>
      <Part name="BottomSheet" m3="md.comp.sheet.bottom" use={say.bottomSheet}>
        <Preview>
          <BottomSheets />
        </Preview>
      </Part>
      <Part name="Carousel" m3="md.comp.carousel" use={say.carousel}>
        <Preview>
          <Carousels />
        </Preview>
      </Part>
      <Part name="Image" m3="none" use={say.siteImage}>
        <Preview>
          <Images />
        </Preview>
      </Part>
      <Part name="Video" m3="none" use={say.video}>
        <Preview>
          <Videos />
        </Preview>
      </Part>
      <Part name="DataTable" m3="none" use={say.dataTable}>
        <Preview>
          <DataTables />
        </Preview>
      </Part>
      <Part name="Steps" m3="none" use={say.steps}>
        <Preview>
          <SiteSteps>
            {say.stepItems.map((step, i) => (
              <SiteStep key={step.title} number={i + 1} {...step} />
            ))}
          </SiteSteps>
        </Preview>
      </Part>
    </>
  );
}
