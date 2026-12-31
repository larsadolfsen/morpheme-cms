import type { ReactNode } from 'react';
import {
  SiteBottomSheet,
  SiteBottomSheetHeading,
  SiteButton,
  SiteCard,
  SiteCarousel,
  SiteCarouselItem,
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
import { Example, Part } from '../../components/PartsShown';
import { Preview } from '../../components/Preview';
import { SheetBody } from '../../components/SheetBody';
import { SupportingText } from '../../../ui';
import { exampleImage } from './examples';
import { t } from '../../../i18n';

const say = t.parts.screens.containment;
const numbers = [1, 2, 3, 4, 5, 6];

function Image({ n }: { n: number }) {
  return <SiteCarouselItem media={<img src={exampleImage} alt="" />} title={say.image(n)} />;
}

function Dialogs() {
  const actions = (
    <>
      <SiteButton kind="text">{say.cancel}</SiteButton>
      <SiteButton>{say.accept}</SiteButton>
    </>
  );
  return (
    <div className="mo-grid mo-grid-2">
      <Example shown label={say.dialogKinds.basic}>
        <SiteDialog headline={say.heading} supportingText={say.text} actions={actions} />
      </Example>
      <Example shown label={say.dialogKinds.icon}>
        <SiteDialog icon="info" headline={say.heading} supportingText={say.text} divider actions={actions}>
          <div className="mo-stack">
            {say.choices.map((c, i) => (
              <SiteCheckbox key={c} label={c} checked={i === 0} />
            ))}
          </div>
        </SiteDialog>
      </Example>
      <Example shown label={say.dialogKinds.fullScreen}>
        <FullScreenDialogSample />
      </Example>
      <Example shown label={say.dialogKinds.container}>
        <SiteDialog headline={say.heading} supportingText={say.text} />
      </Example>
    </div>
  );
}

function BottomSheets() {
  const frame = (label: string, sheet: ReactNode) => (
    <Example shown label={label}>
      <Preview stage>
        <SheetBody>
          <SupportingText medium>{say.page}</SupportingText>
        </SheetBody>
        {sheet}
      </Preview>
    </Example>
  );
  const texts = (count: number) => (
    <div className="mo-stack">
      {Array.from({ length: count }, (_, i) => (
        <p key={i + 1}>{say.text}</p>
      ))}
    </div>
  );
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
    <>
      <Preview>
        <div className="mo-stack">
          <Example shown label={say.sheetKinds.modal}>
            <ModalSheetSample />
          </Example>
          <Example shown label={say.sheetKinds.modalSideSheet}>
            <ModalSheetSample wide="side-sheet" label={say.openSideSheet} />
          </Example>
          <Example shown label={say.sheetKinds.modalSheet}>
            <ModalSheetSample wide="sheet" label={say.openWideSheet} />
          </Example>
        </div>
      </Preview>
      <div className="mo-grid mo-grid-2">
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
            <p>{say.text}</p>
          </SiteBottomSheet>,
        )}
        {frame(
          say.sheetKinds.actions,
          <SiteBottomSheet
            kind="standard"
            state="expanded"
            label={say.sheetLabel}
            dragHandleLabel={say.dragHandle}
            actions={
              <>
                <SiteButton kind="text">{say.cancel}</SiteButton>
                <SiteButton>{say.accept}</SiteButton>
              </>
            }
          >
            <SiteImage image={{ src: exampleImage }} ratio="16 / 9" sizes="40rem" />
            <SiteBottomSheetHeading headline={say.heading} supportingText={say.text} />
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
    </>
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
    <div className="mo-stack">
      <Example shown label={say.layouts.uncontained}>
        <SiteCarousel
          label={say.roleDescription}
          roleDescription={say.roleDescription}
          itemRoleDescription={say.item}
          items={numbers.slice(0, 5).map((n) => ({
            key: String(n),
            label: say.card(n),
            content: <SiteCard kind="outlined" headline={say.card(n)} supporting={say.text} />,
          }))}
          indicatorLabels={numbers.slice(0, 5).map((n) => say.show(n))}
        />
      </Example>
      <Example shown label={say.layouts.narrow}>
        <div className="mo-grid mo-grid-3">
          <SiteCarousel
            label={say.roleDescription}
            roleDescription={say.roleDescription}
            itemRoleDescription={say.item}
            items={numbers.slice(0, 5).map((n) => ({
              key: String(n),
              label: say.card(n),
              content: <SiteCard kind="outlined" headline={say.card(n)} supporting={say.text} />,
            }))}
            indicatorLabels={numbers.slice(0, 5).map((n) => say.show(n))}
          />
        </div>
      </Example>
      <Example shown label={say.layouts.multiAspect}>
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
      </Example>
      <Example shown label={say.layouts.multiBrowse}>
        {images('multi-browse')}
      </Example>
      <Example shown label={say.layouts.hero}>
        {images('hero')}
      </Example>
      <Example shown label={say.layouts.heroCenter}>
        {images('hero', 'center')}
      </Example>
      <Example shown label={say.layouts.fullScreen}>
        {images('full-screen')}
      </Example>
    </div>
  );
}

function Videos() {
  const video = { href: 'https://www.youtube.com/', player: '', title: say.heading };
  return (
    <div className="mo-grid mo-grid-2">
      <Example shown label={say.videoKinds.image}>
        <SiteVideo {...video} still={{ src: exampleImage }} />
      </Example>
      <Example shown label={say.videoKinds.noImage}>
        <SiteVideo {...video} still={null} />
      </Example>
    </div>
  );
}

function Images() {
  const image = { src: exampleImage, alt: say.heading, width: 640, height: 400 };
  return (
    <div className="mo-grid mo-grid-2">
      <Example shown label={say.imageKinds.whole}>
        <SiteImage image={image} />
      </Example>
      <Example shown label={say.imageKinds.shape}>
        <SiteImage image={image} ratio="1 / 1" />
      </Example>
      <Example shown label={say.imageKinds.crop}>
        <SiteImage image={{ ...image, crop: [50, 10, 50, 50] }} ratio="16 / 10" />
      </Example>
    </div>
  );
}

function DataTables() {
  const table = { header: say.dataTableHeader, rows: say.dataTableRows, align: ['left', 'left', 'right'] as const };
  return (
    <div className="mo-grid mo-grid-2">
      <Example shown label={say.dataTableKinds.header}>
        <SiteDataTable {...table} label={say.dataTableKinds.header} />
      </Example>
      <Example shown label={say.dataTableKinds.striped}>
        <SiteDataTable {...table} striped label={say.dataTableKinds.striped} />
      </Example>
    </div>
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
        <BottomSheets />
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
