import { useState } from 'react';

export function SwapText({ text, swapped, title }: { text: string; swapped: string; title?: string }) {
  const [on, setOn] = useState(false);
  return (
    <span
      tabIndex={0}
      title={title}
      onClick={() => setOn((was) => !was)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setOn((was) => !was);
        }
      }}
    >
      {on ? swapped : text}
    </span>
  );
}
