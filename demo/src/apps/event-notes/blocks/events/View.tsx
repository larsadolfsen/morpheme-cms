import { useInText } from '@morphemecms/cms/src/standard/view';
import Card from '@theme/ui/Card';
import List, { ListItem } from '@theme/ui/List';
import type { EventsView } from './events';

const dateOf = (startDate?: string) => startDate && <time dateTime={startDate}>{startDate}</time>;

export default function View({ view, headingId }: { view: EventsView; headingId?: string }) {
  const inText = useInText();
  return view.cards ? (
    <ul className={['mo-block-cards', inText].filter(Boolean).join(' ')} aria-labelledby={headingId}>
      {view.events.map((event, i) => (
        <Card key={i} as="li" kind="outlined" headline={event.name} subhead={dateOf(event.startDate)} supporting={event.description} />
      ))}
    </ul>
  ) : (
    <List className={inText} aria-labelledby={headingId}>
      {view.events.map((event, i) => (
        <ListItem key={i} headline={event.name} supporting={event.description} trailingSupporting={dateOf(event.startDate)} />
      ))}
    </List>
  );
}
