import Button from '@theme/ui/Button';
import Dialog from '@theme/ui/Dialog';
import type { NoteView } from './viewOf';

export default function View({ view }: { view: NoteView }) {
  return (
    <Dialog
      headline={view.name}
      supportingText={view.description}
      actions={
        <Button kind="text" command="close" commandfor={view.id}>
          Close
        </Button>
      }
    />
  );
}
