import type { GuildAction } from "./guildMotion.mjs";
export const TURN_NAMES: string[];
export const TURN_CELL: [number,number];
export const TURN_LABELS: string[];
export function directionForGuildAngle(angle: number): number;
export function guildTurnaroundFrame(name: string, form: number, direction: number): {row:number;col:number;flip:boolean}|null;
export function drawGumihoTails(ctx: CanvasRenderingContext2D, form:number, action:GuildAction, seconds:number, reduced?:boolean):void;
export function paintGuildTurnaround(ctx: CanvasRenderingContext2D, atlas: HTMLImageElement|null, name: string, form: number, direction: number, action: GuildAction, seconds: number, reduced?: boolean, seatedAtlas?: HTMLImageElement|null, preferSeat?: boolean): boolean;
