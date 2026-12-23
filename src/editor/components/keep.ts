export const kept = new Map<string, unknown>();

export function keep(key: string, value: unknown) {
  kept.set(key, value);
}
