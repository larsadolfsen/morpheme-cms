import { Fragment } from 'react';
import { Svg } from '@morphemecms/cms/src/icon';
import { Link } from '@morphemecms/cms/src/standard/view';
import Button from '@theme/ui/Button';
import IconButton from '@theme/ui/IconButton';
import { LinearProgressIndicator } from '@theme/ui/ProgressIndicator';

export type SnackbarLink = { text: string; href: string };
export type SnackbarAction = { label: string; href?: string } & Record<string, unknown>;

export const snackbarClass = (longerAction?: boolean) => ['mo-snackbar', longerAction && 'mo-is-longer-action'].filter(Boolean).join(' ');

export default function Snackbar({
  text,
  links = [],
  action,
  longerAction,
  closeLabel,
  error,
  progress,
  className,
  ...rest
}: {
  text: string;
  links?: SnackbarLink[];
  action?: SnackbarAction;
  longerAction?: boolean;
  closeLabel?: string;
  error?: boolean;
  progress?: string;
  className?: string;
} & Record<string, unknown>) {
  const { label, ...actionRest } = action ?? { label: '' };
  return (
    <div role={error ? 'alert' : 'status'} className={[snackbarClass(longerAction), className].filter(Boolean).join(' ')} {...rest}>
      <p className="mo-snackbar__supporting-text">
        {text}
        {links.map((link) => (
          <Fragment key={link.href + link.text}>
            {' '}
            <Link href={link.href} className="mo-snackbar__link">
              {link.text}
              <Svg name="arrow_forward" size={14} />
            </Link>
          </Fragment>
        ))}
      </p>
      {(action || closeLabel) && (
        <div className="mo-snackbar__actions">
          {action && (
            <Button kind="text" className="mo-snackbar__action" {...actionRest}>
              {label}
            </Button>
          )}
          {closeLabel && <IconButton icon="close" label={closeLabel} className="mo-snackbar__close" data-snackbar-close="" />}
        </div>
      )}
      {progress && <LinearProgressIndicator label={progress} className="mo-snackbar__progress" />}
    </div>
  );
}
