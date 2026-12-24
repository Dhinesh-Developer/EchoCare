import { FormEvent, useEffect, useState } from 'react'
import { Activity, Brain, FileText, HeartPulse, Map, Moon, ShieldCheck, Sparkles, Sun, Siren } from 'lucide-react'
import { api } from '../lib/api'
import { useApp } from '../lib/store'
import { Btn, Field, Alert } from '../components/ui'

const SLIDES = [
  { icon: <Brain size={20} />, t: 'Longitudinal Evidence RAG', d: 'Insights only appear when your own records agree across sources, each with an explainable confidence score.' },
  { icon: <ShieldCheck size={20} />, t: 'Safety-first AI', d: 'An emergency guard runs before every message. No diagnoses, ever: only discussion points for your clinician.' },
  { icon: <Map size={20} />, t: 'District-wise doctor finder', d: 'Filter by specialty and district, rank by rating, experience and distance, and navigate in one tap.' },
  { icon: <FileText size={20} />, t: 'One-click consultation PDF', d: 'Walk into any appointment with your timeline, labs, vitals and medicines neatly organised.' },
]

export default function Login() {
  const { login } = useApp()
  const [mode, setMode] = useState<'login' | 'register'>('login'); const [step, setStep] = useState(1); const [f, setF] = useState({ name: '', email: '', password: '', legal_name: '', id_type: 'aadhaar', id_last4: '', date_of_birth: '', phone: '', address: '' })
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [i, setI] = useState(0)
  useEffect(() => { const t = setInterval(() => setI(x => (x + 1) % SLIDES.length), 5000); return () => clearInterval(t) }, [])
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(''); setBusy(true)
    try { const r = await api.post(`/api/auth/${mode}`, mode === 'login' ? { email: f.email, password: f.password } : f); if (mode === 'register') { setErr('Registration submitted. An administrator must approve your identity before you can sign in.'); setMode('login'); setStep(1) } else await login(r.token, r.user) }
    catch (x: any) { setErr(x.message) } finally { setBusy(false) }
  }
  return <div className="login-wrap">
    <div className="login-art">
      <div className="brand" style={{ color: '#fff' }}><span className="logo" style={{ background: 'rgba(255,255,255,.2)' }}><HeartPulse size={19} /></span>EchoCare</div>
      <div className="stack" style={{ gap: 22 }}>
        <div><div className="eyebrow" style={{ color: 'rgba(255,255,255,.75)' }}>AI healthcare companion</div><h1 style={{ color: '#fff', fontSize: 40, lineHeight: 1.1, maxWidth: 14 + 'ch' }}>Your health story, finally in one place.</h1>
          <p style={{ color: 'rgba(255,255,255,.85)', marginTop: 14, maxWidth: '48ch', fontSize: 15.5 }}>Track, understand and prepare: symptoms, vitals, labs and medicines, connected by evidence-grounded AI.</p></div>
        <div className="stack" style={{ gap: 10, minHeight: 190 }}>{SLIDES.map((s, k) => <div key={k} className="feature-pill" style={{ opacity: k === i ? 1 : .5, transform: k === i ? 'scale(1.02)' : 'none', transition: '.4s', alignItems: 'flex-start' }}>
          <span style={{ marginTop: 2 }}>{s.icon}</span><div><b>{s.t}</b>{k === i && <div style={{ fontWeight: 400, opacity: .9, marginTop: 2 }}>{s.d}</div>}</div></div>)}</div>
      </div>
      <div className="row small" style={{ opacity: .8 }}><Siren size={15} />In an emergency, call 112. EchoCare does not diagnose.</div>
    </div>
    <div className="login-form"><div className="box fade-in">
      <div className="row between" style={{ marginBottom: 22 }}><div><h1 style={{ fontSize: 24 }}>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1><p className="muted small" style={{ marginTop: 4 }}>{mode === 'login' ? 'Sign in to continue to EchoCare.' : 'Your records stay private to your account.'}</p></div>
        </div>
      <form className="stack" onSubmit={submit}>
        {mode === 'register' && <Field label="Full name"><input className="input" required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoComplete="name" /></Field>}
        <Field label="Email"><input className="input" type="email" required value={f.email} onChange={e => setF({ ...f, email: e.target.value })} autoComplete="email" /></Field>
        <Field label="Password" hint={mode === 'register' ? 'At least 8 characters' : undefined}><input className="input" type="password" required minLength={mode === 'register' ? 8 : 1} value={f.password} onChange={e => setF({ ...f, password: e.target.value })} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></Field>
        {mode === 'register' && step === 2 && <div className="stack"><h3>KYC identity verification</h3><p className="small muted">Submit basic identity details for administrator review. Only the last four ID digits are stored.</p><Field label="Legal name"><input className="input" required value={f.legal_name} onChange={e => setF({ ...f, legal_name: e.target.value })} /></Field><Field label="Government ID"><select className="select" value={f.id_type} onChange={e => setF({ ...f, id_type: e.target.value })}><option value="aadhaar">Aadhaar</option><option value="passport">Passport</option><option value="driving_licence">Driving licence</option><option value="voter_id">Voter ID</option></select></Field><Field label="Last 4 digits"><input className="input" required minLength={4} maxLength={4} value={f.id_last4} onChange={e => setF({ ...f, id_last4: e.target.value.replace(/\D/g, '') })} /></Field><Field label="Date of birth"><input className="input" type="date" value={f.date_of_birth} onChange={e => setF({ ...f, date_of_birth: e.target.value })} /></Field><Field label="Phone"><input className="input" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} /></Field><Field label="Address"><textarea className="textarea" value={f.address} onChange={e => setF({ ...f, address: e.target.value })} /></Field></div>}
        {err && <Alert tone="bad">{err}</Alert>}
        {mode === 'register' && step === 1 ? <Btn variant="primary" type="button" onClick={() => setStep(2)} style={{ padding: '12px' }}>Next</Btn> : <Btn variant="primary" type="submit" disabled={busy} style={{ padding: '12px' }}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Submit registration'}</Btn>}
      </form>
      <p className="small muted" style={{ textAlign: 'center', marginTop: 18 }}>{mode === 'login' ? 'New to EchoCare?' : 'Already registered?'}{' '}<a href="#" onClick={e => { e.preventDefault(); setMode(mode === 'login' ? 'register' : 'login'); setErr('') }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</a></p>
      <p className="tiny faint" style={{ textAlign: 'center', marginTop: 22 }}>New registrations require administrator identity approval before sign-in.</p>
    </div></div>
  </div>
}
