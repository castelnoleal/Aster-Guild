// Preview-only cosmetic choice, separate from the worker's prompt and model.
type Form = 0 | 1 | 2;
const overrides = new Map<string, Form>();
export function guildFormOverride(id: string): Form | undefined {
  return overrides.get(id);
}
export function setGuildFormOverride(id: string, value: string): void {
  if (value === '0' || value === '1' || value === '2') overrides.set(id, Number(value) as Form);
  else overrides.delete(id);
}
