import { type ReactNode, useRef, useState, useMemo } from 'react';
import { dialCodes, regionOf, countries, flagOf, countryName } from '../data/lists/countries';
import { SiteTextFieldButton } from '../../themeUi';
import { t } from '../../i18n';
import { ChoiceSheet } from './ChoiceSheet';

export function PhoneField({ code, onCode, children }: { code: string; onCode: (code: string) => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [picked, setPicked] = useState<string>();
  const region = picked && dialCodes[picked] === code ? picked : regionOf(code);
  const options = useMemo(
    () => countries().map((c) => ({ value: c.region, label: `${flagOf(c.region)} ${c.name}`, detail: c.code, words: c.words })),
    [],
  );
  const name = region ? countryName(region) : code;
  return (
    <div className="mo-editor-phone-row">
      <div className="mo-keep">
        <SiteTextFieldButton
          aria-haspopup="dialog"
          aria-label={t.common.phoneCode.label(name, code)}
          title={name}
          onClick={() => {
            dialog.current?.showModal();
            dialog.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'center' });
          }}
        >
          {region && <span aria-hidden="true">{flagOf(region)}</span>}
          <span className="mo-editor-phone-code">{code}</span>
        </SiteTextFieldButton>
      </div>
      <div className="mo-fill">{children}</div>
      <ChoiceSheet
        dialog={dialog}
        title={t.common.phoneCode.title}
        value={region ?? ''}
        options={options}
        search={t.common.phoneCode.search}
        onChange={(r) => {
          setPicked(r);
          onCode(dialCodes[r]);
        }}
      />
    </div>
  );
}
