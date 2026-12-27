// Atlas row order matches tools/draw-guild-familiars.py.
export const GUILD_FAMILIARS = ['Vesper', 'Cinder', 'Orison', 'Mirren', 'Lyra', 'Argus'] as const;
export type GuildFamiliar = (typeof GUILD_FAMILIARS)[number];

export function guildFamiliarFor(name: string, isManager = false): GuildFamiliar | undefined {
  if (isManager) return 'Vesper';
  const key = name.trim().toLowerCase();
  return GUILD_FAMILIARS.find(familiar => familiar.toLowerCase() === key);
}

/** Visual treatment only. Never changes agent opts, tools, or model reasoning. */
export function guildPortraitState(status?: string) {
  const moving = status !== 'ghost' && status !== 'gone' && status !== 'offline';
  const form = status === 'thinking' || status === 'compacting' ? 2 :
    status === 'working' || status === 'waiting' || status === 'blocked' || status === 'looping' ? 1 : 0;
  return {moving, form};
}
