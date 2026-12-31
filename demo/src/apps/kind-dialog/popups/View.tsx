// A promotion kind of the demo's app "kind-dialog": plain class names, scoped to the app (contract 8).
import Button from '@theme/ui/Button';
import './kind.css';

export default function View({ view, button }: { view: { note: string }; button: unknown }) {
  return (
    // The outer element carries the app's scope (data-mo-app), so the app's rules style what is inside it.
    <section>
      <div className="kind-box">
        <p className="kind-note">{view.note}</p>
        <Button kind="tonal" copyText="WINTER10">
          Copy WINTER10
        </Button>
      </div>
      {button as never}
    </section>
  );
}
