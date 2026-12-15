export const loadingIndicatorClass = (contained?: boolean) =>
  ['mo-loading-indicator', contained && 'mo-loading-indicator__contained'].filter(Boolean).join(' ');

export default function LoadingIndicator({
  label,
  contained,
  className,
  ...rest
}: { label: string; contained?: boolean; className?: string } & Record<string, unknown>) {
  return (
    <span
      role="progressbar"
      aria-label={label}
      className={[loadingIndicatorClass(contained), className].filter(Boolean).join(' ')}
      {...rest}
    >
      <span className="mo-loading-indicator__shape"></span>
    </span>
  );
}
