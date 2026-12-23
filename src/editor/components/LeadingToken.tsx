export type TokenKind = 'shape' | 'elevation' | 'font' | 'color';

export function LeadingToken({ kind, value, weight }: { kind: TokenKind; value: string; weight?: string }) {
  return (
    <span className="mo-list__item-image mo-editor-token-sample" aria-hidden="true">
      {kind === 'shape' && <span className="mo-editor-token-shape" style={{ borderTopLeftRadius: value }} />}
      {kind === 'elevation' && <span className="mo-editor-token-elevation" style={{ boxShadow: value }} />}
      {kind === 'font' && (
        <span className="mo-editor-token-font" style={{ fontFamily: value, fontWeight: weight }}>
          Aa
        </span>
      )}
      {kind === 'color' && <span className="mo-editor-token-color" style={{ background: value }} />}
    </span>
  );
}
