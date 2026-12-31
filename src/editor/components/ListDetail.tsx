import type { ReactNode } from 'react';

export function ListDetail({ list, detail, hidden }: { list: ReactNode; detail: ReactNode; hidden?: boolean }) {
  return (
    <div hidden={hidden} className="mo-editor-split">
      <div className="mo-fill">{list}</div>
      {detail}
    </div>
  );
}
