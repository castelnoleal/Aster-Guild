export const GUILD_STATIONS: Record<string,{title:string;tool:string;work:string;color:string}>;
export const MISSION_QUESTION: string;
export function suggestGuildStation(brief:string): string;
export function guildMission(brief:string,answer:string,specialist:string): string;
export function vesperModelKey(engine?:string, model?:string): string;
export function vesperForm(key:string, higherKeys:readonly string[], override?:0|1|2): 0|1|2;
export const VESPER_TAILS: readonly number[];
