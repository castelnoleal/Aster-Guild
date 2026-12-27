const {test}=require('node:test');
const assert=require('node:assert/strict');
test('Nine distinct tails and explicit higher-model designation',async()=>{
 const {VESPER_TAILS,vesperModelKey,vesperForm}=await import('../src/shared/guildMission.mjs');
 assert.equal(new Set(VESPER_TAILS).size,9);
 const high=vesperModelKey('claude','Opus Exact');
 assert.equal(vesperForm(high,[high]),1);
 assert.equal(vesperForm(vesperModelKey('codex','Opus Exact'),[high]),0);
 assert.equal(vesperForm('',[high]),0);
 assert.equal(vesperForm(high,[high],2),2);
});
test('Mission stays bounded until question is answered and supports optional delegation',async()=>{
 const {guildMission,suggestGuildStation,GUILD_STATIONS}=await import('../src/shared/guildMission.mjs');
 assert.equal(Object.keys(GUILD_STATIONS).length,6);
 assert.throws(()=>guildMission('Create an app','','Cinder'),/mission and an answer/);
 assert.throws(()=>guildMission('Review the code','One patch','Argus'),/text station/);
 assert.equal(suggestGuildStation('Fix this web app bug'),'Cinder');
 assert.equal(suggestGuildStation('Help plan my week'),'Vesper');
 assert.match(guildMission('Fix my app','Just one patch','Cinder'),/Suggested Familiar: Cinder/);
 assert.match(guildMission('Plan my week','Simple checklist','Vesper'),/unless a specialist is genuinely needed/);
});
