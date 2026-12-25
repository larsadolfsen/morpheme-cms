// How "Events" looks, on the site and in the editor: each event's name, date and description under each other.
import type { EventsView } from './events';

export default function View({ view }: { view: EventsView }) {
  return (
    <ul className="mo-block-list" data-layout={view.cards ? 'cards' : 'list'}>
      {view.events.map((event, i) => (
        <li key={i} className="row">
          <strong>{event.name}</strong>
          {event.startDate ? <time dateTime={event.startDate}>{event.startDate}</time> : null}
          {event.description ? <p>{event.description}</p> : null}
        </li>
      ))}
    </ul>
  );
}
