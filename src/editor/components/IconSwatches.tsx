import { SvgFile } from '../../icon';

export function IconSwatches({ icons, label }: { icons: string[]; label: string }) {
  return (
    <span role="img" aria-label={label} className="mo-keep mo-editor-icon-dots">
      {icons.map((file, i) => (
        <SvgFile key={i} file={file} />
      ))}
    </span>
  );
}
