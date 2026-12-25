// How "Tickets" looks, on the site and in the editor: each ticket's name and description, under each other.
import type { TicketsView } from './tickets';

export default function View({ view }: { view: TicketsView }) {
  return (
    <ul className="mo-block-list">
      {view.tickets.map((ticket, i) => (
        <li key={i} className="row">
          <strong>{ticket.name}</strong>
          {ticket.description ? <p>{ticket.description}</p> : null}
        </li>
      ))}
    </ul>
  );
}
