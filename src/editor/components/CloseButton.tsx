import { SiteTooltip, SiteIconButton } from '../../themeUi';
import { t } from '../../i18n';

export function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <SiteTooltip text={t.common.close} className="mo-editor-close-button">
      <SiteIconButton icon="close" label={t.common.close} onClick={onClick} />
    </SiteTooltip>
  );
}
