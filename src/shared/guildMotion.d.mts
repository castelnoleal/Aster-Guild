export type GuildAction = 'walk'|'work'|'focus'|'blocked'|'done'|'idle'|'away';
export const GUILD_ACTORS: Record<string, {kind:string; dark:string; main:string; light:string; trim:string; skin:string; eye:string}>;
export function guildAction(state: string, status: string, liveStatus?: string): GuildAction;
export function guildActorForm(status: string, liveStatus?: string): 0|1|2;
export function paintGuildActor(ctx: CanvasRenderingContext2D, name: string, action: GuildAction, time: number, facing?: number, reduced?: boolean, portraitAtlas?: HTMLImageElement | null, requestedForm?: number): void;
