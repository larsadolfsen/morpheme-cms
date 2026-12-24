import { useState } from 'react';
import { t } from '../../i18n';
import { siteCardClass } from '../../themeUi';
import { safeImageSrc } from '../../../lib/safe-url.mjs';

export function SharePreview({ image, domain, title, description }: { image: string; domain: string; title: string; description: string }) {
  const [tall, setTall] = useState(false);
  return (
    <figure aria-label={t.forms.sharePreview} className={`${siteCardClass('outlined')} mo-editor-share-preview`}>
      <img
        src={safeImageSrc(image)}
        alt=""
        className={`mo-editor-share-preview-image ${tall ? 'mo-editor-share-preview-image-tall' : ''}`}
        onLoad={(e) => setTall(e.currentTarget.naturalHeight >= e.currentTarget.naturalWidth)}
      />
      <figcaption className="mo-editor-gapped-25 mo-editor-share-preview-text">
        <span className="mo-truncate mo-typescale-label-small mo-editor-share-preview-domain">{domain}</span>
        <span className="mo-clamp-2 mo-typescale-title-small mo-editor-share-preview-title">{title}</span>
        <span className="mo-clamp-2 mo-typescale-body-medium mo-editor-share-preview-description">{description}</span>
      </figcaption>
    </figure>
  );
}
