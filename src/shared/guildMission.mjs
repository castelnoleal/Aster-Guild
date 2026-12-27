export const GUILD_STATIONS={
 Vesper:{title:'Receiving desk',tool:'Mission ledger',work:'Review the brief, ask what success looks like, and coordinate the handoff.',color:'#ed9a9e'},
 Cinder:{title:'Forge terminal',tool:'Code editor & test console',work:'Edit project files, run targeted checks, and deliver a patch.',color:'#ffad78'},
 Orison:{title:'Study table',tool:'Open references & study notes',work:'Compare sources and prepare a study guide.',color:'#f3cf8d'},
 Mirren:{title:'Story stage',tool:'Scene cards & dialogue script',work:'Draft an interactive scene and keep its continuity.',color:'#8fdbc7'},
 Lyra:{title:'Scribe station',tool:'Draft & revision manuscript',work:'Write or revise prose, dialogue, and verse.',color:'#e0a4dc'},
 Argus:{title:'Lookout',tool:'Viewfinder & observation log',work:'Review a camera reference only when camera access is explicitly enabled.',color:'#abcbf7'}
};
export const MISSION_QUESTION='What would a finished result look like, and what should I leave untouched?';
export function suggestGuildStation(brief) {
 const t=brief.toLowerCase();
 if(/\b(html|web\w*|code|bug|patch|script|app|repo|build|debug|signup|sign-up|unit test)\b/.test(t))return 'Cinder';
 if(/\b(lesson|teach|study|research|explain|sources)\b/.test(t))return 'Orison';
 if(/\b(role.play|roleplay|improv|interactive scene|in character)\b/.test(t))return 'Mirren';
 if(/\b(write|rewrite|poem|story|draft|dialogue|copywriting)\b/.test(t))return 'Lyra';
 return 'Vesper';
}
export function guildMission(brief,answer,specialist) {
 const b=brief.trim(),a=answer.trim();
 if(!b||!a||b.length>2400||a.length>1200)throw Error('Add a mission and an answer before reviewing.');
 if(!(specialist in GUILD_STATIONS)||specialist==='Argus')throw Error('Select an available text station.');
 return `Mission from the receiving desk:\n${b}\n\nSuccess and boundaries:\n${a}\n\n${specialist==='Vesper'?'Stay with this mission unless a specialist is genuinely needed.':'Suggested Familiar: '+specialist+'. Delegate only if needed and only within this brief.'}\nReturn one reviewable result. Do not publish, spend money, or push to remote unless explicitly approved separately.`;
}
export function vesperModelKey(engine,model) {
 return model?.trim() ? (engine||'default')+':'+model.trim().toLowerCase() : '';
}
export function vesperForm(key, higherKeys, override) {
 if(override===0||override===1||override===2)return override;
 return key && higherKeys.includes(key) ? 1 : 0;
}
export const VESPER_TAILS=Object.freeze(Array.from({length:9},(_,i)=>i));
