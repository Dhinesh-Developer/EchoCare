import { useEffect, useState } from 'react'
import { Mic, Save, Square } from 'lucide-react'
import { api } from '../lib/api'
import { useApp } from '../lib/store'
import { useFetch } from '../lib/hooks'
import { useRecorder } from '../lib/recorder'
import { Btn, Card, CardHead, Field, Loading, PageHead, Progress } from '../components/ui'
import { EmergencyAlert, EmergencyInfo } from '../components/Emergency'

const GROUPS = [
  { title: 'About you', key: 'about_you', fields: [['age','Age'],['gender','Gender'],['occupation','Occupation'],['activity_level','Activity level']] },
  { title: 'Symptoms and concern', key: 'main_concern', fields: [['primary_concern','What is your main health concern?'],['duration','How long has this been happening?'],['severity','How severe is it?'],['what_helps','What helps or makes it worse?']] },
  { title: 'Care and history', key: 'care_context', fields: [['conditions','Known conditions'],['allergies','Allergies'],['doctor_visited','Have you visited a doctor for this?'],['treatment','Treatment or medicines tried'],['outcome','Is it cured, improving, unchanged, or worse?'],['family_history','Family history']] },
] as const
export default function Survey() {
  const { toast } = useApp(); const { data, loading } = useFetch<any>('/api/survey'); const [form,setForm]=useState<any>({}); const [story,setStory]=useState(''); const [step,setStep]=useState(0); const [busy,setBusy]=useState(false); const [em,setEm]=useState<EmergencyInfo|null>(null)
  useEffect(()=>setForm(data?{about_you:data.about_you||{},main_concern:data.main_concern||{},care_context:data.care_context||{}}:{about_you:{},main_concern:{},care_context:{}}),[data])
  const rec=useRecorder(async blob=>{setBusy(true);try{const fd=new FormData();fd.append('file',blob,'voice.wav');const r=await api.form('/api/voice/transcribe',fd);if(r.ok)setStory(s=>s+(s?' ':'')+r.text);else toast(r.reason||'Transcription unavailable','bad')}catch(e:any){toast(e.message,'bad')}finally{setBusy(false)}})
  const total=GROUPS.reduce((a,g)=>a+g.fields.length,0), filled=GROUPS.reduce((a,g)=>a+g.fields.filter(([k])=>form[g.key]?.[k]).length,0)
  const save=async()=>{setBusy(true);try{if(story.trim()){const r=await api.post('/api/story',{text:story,original_text:story});if(r.is_emergency){setEm(r);return}}const r=await api.put('/api/survey',form);if(r.is_emergency)setEm(r);else{toast('Health intake saved','ok');setStory('');setStep(0)}}catch(e:any){toast(e.message,'bad')}finally{setBusy(false)}}
  if(loading)return <Loading rows={5}/>
  const group=step?GROUPS[step-1]:null
  return <div className="stack" style={{gap:20}}><PageHead eyebrow="Record" title="Health intake" sub="Tell EchoCare your story by voice or text, then answer guided questions. Original wording and an English copy are stored together." right={<div style={{width:200}}><div className="row between tiny faint"><span>Completeness</span><b>{Math.round(100*filled/total)}%</b></div><Progress value={100*filled/total}/></div>}/>{em&&<EmergencyAlert info={em}/>}<Card><CardHead title={`Step ${step+1} of 4 · ${step?' '+group!.title:' Your story'}`}/><div className="stack">{!step?<><textarea className="textarea" style={{minHeight:150}} value={story} onChange={e=>setStory(e.target.value)} placeholder="Speak or type your symptoms, when they started, and what changed."/><div className="row"><Btn onClick={rec.recording?rec.stop:rec.start} disabled={busy}>{rec.recording?<><Square size={14}/>Stop recording</>:<><Mic size={15}/>Record voice</>}</Btn><span className="small faint">{story.length} / 4000</span></div></>:<div className="stack">{group!.fields.map(([k,label])=><Field key={k} label={label}>{k==='doctor_visited'||k==='outcome'||k==='gender'||k==='activity_level'?<select className="select" value={form[group!.key]?.[k]||''} onChange={e=>setForm({...form,[group!.key]:{...form[group!.key],[k]:e.target.value}})}><option value="">Select…</option>{(k==='outcome'?['Cured','Improving','Unchanged','Worse','Not treated yet']:k==='doctor_visited'?['Yes','No','Planning to']:['Female','Male','Other']).map(o=><option key={o}>{o}</option>)}</select>:k==='primary_concern'||k==='what_helps'||k==='treatment'?<textarea className="textarea" value={form[group!.key]?.[k]||''} onChange={e=>setForm({...form,[group!.key]:{...form[group!.key],[k]:e.target.value}})}/>:<input className="input" value={form[group!.key]?.[k]||''} onChange={e=>setForm({...form,[group!.key]:{...form[group!.key],[k]:e.target.value}})}/>}</Field>)}</div>}<div className="row between"><Btn disabled={!step} onClick={()=>setStep(step-1)}>Back</Btn>{step<3?<Btn variant="primary" onClick={()=>setStep(step+1)}>Next</Btn>:<Btn variant="primary" disabled={busy} onClick={save}><Save size={16}/>Save intake</Btn>}</div></div></Card></div>
}
