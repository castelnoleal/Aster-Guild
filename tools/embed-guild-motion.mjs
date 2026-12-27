import { readFileSync, writeFileSync } from 'node:fs';
const html=new URL('../preview/mobile/index.html',import.meta.url);
let content=readFileSync(html,'utf8');
for(const [key,file] of [['MOTION','guildMotion'],['SEAT','guildSeatMotion'],['TURNAROUND','guildTurnaround'],['MISSION','guildMission']]){
 const moduleSource=readFileSync(new URL('../src/shared/'+file+'.mjs',import.meta.url),'utf8').replace(/^import .*?;\n/gm,'').replace(/^export /gm,'');
 const regex=new RegExp('(/\\* GUILD_'+key+'_START \\*/)[\\s\\S]*?(/\\* GUILD_'+key+'_END \\*/)');
 if(!regex.test(content))throw Error('Missing demo section '+key);
 content=content.replace(regex,(_,a,b)=>a+'\n'+moduleSource+'\n'+b);
}
if(process.argv[2]){
 const roomBundle=readFileSync(new URL('../preview/mobile/guild-room-3d.bundle.js',import.meta.url),'utf8');
 content=content.replace('<script src="guild-room-3d.bundle.js"></script>',()=>'<script>'+roomBundle.replace(/<\/script/gi,'<\\/script')+'</script>');

 content=content.replace(/\.\.\/\.\.\/src\/renderer\/src\/assets\/guild\/(familiar-[a-z-]+\.webp)/g,(_,file)=>
   'data:image/webp;base64,'+readFileSync(new URL('../src/renderer/src/assets/guild/'+file,import.meta.url)).toString('base64'));
 writeFileSync(process.argv[2],content);
}else writeFileSync(html,content);
