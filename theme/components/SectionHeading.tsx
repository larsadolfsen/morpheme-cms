export default function SectionHeading({ text, id, className }: { text: string; id?: string; className?: string }) {
  return (
    <h2 id={id} className={['mo-typescale-headline-large mo-section-heading', className].filter(Boolean).join(' ')}>
      {text}
    </h2>
  );
}
