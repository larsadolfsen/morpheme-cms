import { readBuildSettings } from '../../../../lib/build-settings.mjs';

export type BuildSettings = { contentLane: boolean; paidBuilds: boolean };
export type BuildSetting = keyof BuildSettings;

export function buildSettingsOf(text: string | undefined): BuildSettings {
  try {
    return readBuildSettings(text === undefined ? undefined : JSON.parse(text));
  } catch {
    return readBuildSettings(undefined);
  }
}

export const withBuildSetting = (text: string | undefined, key: BuildSetting, value: boolean): string =>
  `${JSON.stringify({ ...buildSettingsOf(text), [key]: value }, null, 2)}\n`;
