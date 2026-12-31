import Button from '@theme/ui/Button';
import Dialog from '@theme/ui/Dialog';
import type { NoteView } from './viewOf';
import '../../styles.css';

export default function View({ view }: { view: NoteView }) {
  return (
    <Dialog
      headline={view.name}
      supportingText={view.description && <p className="event-note">{view.description}</p>}
      actions={
        <Button kind="text" command="close" commandfor={view.id}>
          Close
        </Button>
      }
    />
  );
}
