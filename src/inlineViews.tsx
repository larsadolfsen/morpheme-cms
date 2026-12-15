import type { ComponentType } from 'react';
import InlineList from './InlineList';
import type { BlockData, BlockProps } from './blocks';
import type { Field } from './schema';
import type { RowSpec } from './BlockDialog';
import InlineCards from './InlineCards';
import InlineCarousel from './InlineCarousel';
import InlineTable from './InlineTable';
import InlineNotice from './InlineNotice';
import InlineVideo from './InlineVideo';
import InlineSteps from './InlineSteps';
import InlineExpand from './InlineExpand';
import InlineButtons from './InlineButtons';
import InlinePriceCards from './InlinePriceCards';
import InlineTestimonials from './InlineTestimonials';
import InlinePosts from './InlinePosts';
import InlineImageGrid from './InlineImageGrid';
import type { Change, Focus, Item } from './InlineItems';

export type InlineViewProps = {
  items: Item[];
  props: BlockProps;
  data: BlockData;
  active: number | null;
  col: number | null;
  focus: Focus | null;
  onChange: (change: Change) => void;
  folds?: Record<number, boolean>;
  onFold?: (row: number, open: boolean | null) => void;
  onSettings: (item: number) => void;
  onIcon: (item: number) => void;
  onProps: (patch: BlockProps) => void;
  onPick?: (field: Field, value: string, title: string) => Promise<string | null>;
  onEdit?: () => void;
  onRow?: (spec: RowSpec | null) => void;
};

export const inlineViews: Record<string, ComponentType<InlineViewProps>> = {
  list: InlineList as ComponentType<InlineViewProps>,
  cards: InlineCards,
  carousel: InlineCarousel,
  table: InlineTable,
  notice: InlineNotice,
  video: InlineVideo,
  steps: InlineSteps,
  expand: InlineExpand,
  buttons: InlineButtons,
  pricecards: InlinePriceCards,
  testimonials: InlineTestimonials,
  posts: InlinePosts,
  imagegrid: InlineImageGrid,
};
