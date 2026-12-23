import { useEffect } from 'react';
import { announce, progressStep } from '../../../lib/announce';
import { t } from '../../i18n';

export function Announce({ text, urgent }: { text: string; urgent?: boolean }) {
  useAnnounce(text, { urgent });
  return null;
}

export function useAnnounce(text: string | undefined, { urgent = false, delay = 0 }: { urgent?: boolean; delay?: number } = {}) {
  useEffect(() => {
    if (!text) return;
    if (!delay) return announce(text, { urgent });
    const timer = setTimeout(() => announce(text, { urgent }), delay);
    return () => clearTimeout(timer);
  }, [text]);
}

export const LOADING_DELAY_MS = 400;

export function useLoadAnnounce(text: string) {
  useEffect(() => {
    let said = false;
    const timer = setTimeout(() => {
      said = true;
      announce(text);
    }, LOADING_DELAY_MS);
    return () => {
      clearTimeout(timer);
      if (!said) return;
      setTimeout(() => {
        if (document.querySelector('[role=alert]:not([data-announcer] *)')) return;
        announce(t.common.loaded);
      }, 0);
    };
  }, [text]);
}

export function LoadAnnounce({ text }: { text: string }) {
  useLoadAnnounce(text);
  return null;
}

export function useProgressAnnounce(value: number | undefined, label: string) {
  const step = value === undefined ? undefined : progressStep(value);
  useEffect(() => {
    if (step === undefined || step === 0) return;
    announce(t.common.progressAt(label, step));
  }, [step]);
}
