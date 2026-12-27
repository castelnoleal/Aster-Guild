import { useState } from 'react';
import { useStore } from '@/store/store';
import { GUILD_STATIONS, guildMission, MISSION_QUESTION, suggestGuildStation, vesperModelKey } from '@shared/guildMission.mjs';
import { setVesperHigherModel, vesperHigherModels } from '@/features/retro-office/objects/vesperModelTier';
import './GuildReceivingDesk.css';

let greeted = false;
export function GuildReceivingDesk() {
  const manager = useStore(s => s.agents.find(a => a.isGod || a.id === 'god'));
  const [open,setOpen] = useState(!greeted);
  const [step,setStep] = useState<'brief'|'answer'|'review'>('brief');
  const [brief,setBrief] = useState('');
  const [answer,setAnswer] = useState('');
  const [suggestion,setSuggestion] = useState('Vesper');
  const [notice,setNotice] = useState('');
  const [sending,setSending] = useState(false);
  const [modelTick,tick] = useState(0);
  void modelTick;
  const currentModel=vesperModelKey(manager?.provider,manager?.model);
  const higher=Boolean(currentModel && vesperHigherModels().includes(currentModel));
  const close=()=>{greeted=true;setOpen(false);};
  const dispatch=async ()=>{
    if(sending)return;
    if(!manager?.ptyId){setNotice('Start Vesper’s desktop session before sending. The draft is still here.');return;}
    setSending(true);
    try{
      const body=guildMission(brief,answer,suggestion);
      const r=await window.cth.hiveSend({to:'god',act:'request',subject:'Mission from the receiving desk',body},'human');
      if(!r.ok)throw Error(r.error || 'The mission could not be sent.');
      setNotice('Vesper received the mission. Follow it on the task board and review the delivery.');
      setBrief('');setAnswer('');setStep('brief');close();
    }catch(e){setNotice(e instanceof Error?e.message:'Could not send the mission.');}
    finally{setSending(false);}
  };
  return <>
    <aside className="guild-receiving-entry">
      <button onClick={()=>setOpen(true)}>{step==='review'?'Review staged mission':'Vesper’s receiving desk'}</button>
      {!open && notice && <span role="status">{notice}</span>}
    </aside>
    {open && <div className="guild-receiving-backdrop">
      <section className="guild-receiving-card" role="dialog" aria-modal="true" aria-label="Vesper’s receiving desk">
        <header><div><small>ASTER GUILD · RECEIVING</small><h2>Vesper’s receiving desk</h2></div><button type="button" onClick={close} disabled={sending}>Enter room</button></header>
        {step==='brief' && <>
          <p>Welcome to the Guild. I’m Vesper. Tell me the mission before we head to the workroom.</p>
          <label>Mission<textarea maxLength={2400} value={brief} onChange={e=>setBrief(e.currentTarget.value)} /></label>
          <button className="guild-primary" disabled={!brief.trim()} onClick={()=>{setSuggestion(suggestGuildStation(brief));setNotice('');setStep('answer');}}>Tell Vesper</button>
        </>}
        {step==='answer' && <>
          <p>{MISSION_QUESTION}</p><label>Your answer<textarea maxLength={1200} value={answer} onChange={e=>setAnswer(e.currentTarget.value)} /></label>
          <div className="guild-receiving-actions"><button onClick={()=>setStep('brief')}>Back</button><button className="guild-primary" disabled={!answer.trim()} onClick={()=>{setStep('review');close();}}>Stage mission and enter room</button></div>
        </>}
        {step==='review' && <>
          <p className="guild-receiving-brief">{brief}</p><p className="guild-receiving-brief">{answer}</p>
          <label>Suggested work station<select value={suggestion} onChange={e=>setSuggestion(e.currentTarget.value)}>
            {Object.entries(GUILD_STATIONS).filter(([name])=>name!=='Argus').map(([name,data])=><option key={name} value={name}>{name} · {data.title}</option>)}
          </select></label>
          <p><b>{GUILD_STATIONS[suggestion].tool}</b> · {GUILD_STATIONS[suggestion].work}</p>
          <p>The mission is still a draft. Sending it may use your selected provider’s allowance.</p>
          <div className="guild-receiving-actions"><button disabled={sending} onClick={()=>setStep('answer')}>Edit answer</button><button className="guild-primary" disabled={sending} onClick={()=>void dispatch()}>{sending?'Sending…':'Approve and send to Vesper'}</button></div>
        </>}
        {currentModel && <label className="guild-model-tier"><input type="checkbox" checked={higher} onChange={e=>{setVesperHigherModel(currentModel,e.currentTarget.checked);tick(x=>x+1);}} /> Treat {manager?.model} as a higher model for Vesper’s appearance</label>}
        {notice && <p role="status">{notice}</p>}
      </section>
    </div>}
  </>;
}
