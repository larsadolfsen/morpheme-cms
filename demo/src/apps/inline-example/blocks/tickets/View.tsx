import { useInText } from '@morphemecms/cms/src/standard/view';
import List, { ListItem } from '@theme/ui/List';
import type { TicketsView } from './tickets';

export default function View({ view }: { view: TicketsView }) {
  return (
    <List className={useInText()}>
      {view.tickets.map((ticket, i) => (
        <ListItem key={i} headline={ticket.name} supporting={ticket.description} />
      ))}
    </List>
  );
}
