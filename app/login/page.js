'use client'
import { useState } from 'react'
import { createClient } from '../../lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [mode, setMode]         = useState('login')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [nome, setNome]         = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [success, setSuccess]   = useState('')
  const [showPass, setShowPass] = useState(false)
  const router  = useRouter()
  const sb      = createClient()

  const msgs = {
    'Invalid login credentials':           'E-mail ou senha incorretos.',
    'Email not confirmed':                  'Confirme seu e-mail antes de entrar.',
    'User already registered':              'Este e-mail já está cadastrado.',
    'Password should be at least 6 characters': 'A senha precisa ter no mínimo 6 caracteres.',
    'Invalid email':                        'E-mail inválido.',
    'Signup requires a valid password':     'Senha inválida.',
  }

  async function submit() {
    setError(''); setSuccess(''); setLoading(true)
    try {
      if (mode === 'login') {
        const { error: e } = await sb.auth.signInWithPassword({ email, password })
        if (e) throw e
        router.push('/dashboard')
        router.refresh()
      } else if (mode === 'register') {
        if (!nome.trim()) throw new Error('Informe seu nome')
        const { error: e } = await sb.auth.signUp({
          email, password, options: { data: { nome } }
        })
        if (e) throw e
        setSuccess('Conta criada! Verifique seu e-mail para confirmar.')
        setMode('login')
      } else {
        const { error: e } = await sb.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`
        })
        if (e) throw e
        setSuccess('Link enviado! Verifique seu e-mail.')
        setMode('login')
      }
    } catch (e) {
      setError(msgs[e.message] || e.message)
    } finally {
      setLoading(false)
    }
  }

  function handleKey(e) { if (e.key === 'Enter') submit() }

  const L = {
    login:    { title: 'Bem-vindo de volta',  sub: 'Acesse seu painel de vendas',       btn: 'Entrar' },
    register: { title: 'Criar sua conta',     sub: 'Comece a gerenciar suas vendas',    btn: 'Criar conta' },
    reset:    { title: 'Recuperar acesso',    sub: 'Enviaremos um link por e-mail',     btn: 'Enviar link' },
  }[mode]

  const particles = Array.from({length:20},(_,i)=>({
    id:i, x:Math.random()*100, size:2+Math.random()*3,
    dur:7+Math.random()*8, delay:Math.random()*10,
  }))

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        body{font-family:'DM Sans',sans-serif;background:#09090b;height:100vh;overflow:hidden}
        .scene{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;
          background:radial-gradient(ellipse 80% 60% at 50% -10%,#1e0900 0%,#09090b 65%)}
        .scene::before{content:'';position:absolute;inset:0;
          background-image:linear-gradient(rgba(234,88,12,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(234,88,12,.07) 1px,transparent 1px);
          background-size:52px 52px;
          mask-image:radial-gradient(ellipse 75% 75% at 50% 50%,#000 20%,transparent 100%)}
        .orb{position:absolute;border-radius:50%;filter:blur(90px);pointer-events:none}
        .o1{width:550px;height:550px;background:radial-gradient(circle,rgba(234,88,12,.15) 0%,transparent 70%);
          top:-150px;left:-80px;animation:d1 14s ease-in-out infinite alternate}
        .o2{width:420px;height:420px;background:radial-gradient(circle,rgba(194,65,12,.1) 0%,transparent 70%);
          bottom:-100px;right:-60px;animation:d2 18s ease-in-out infinite alternate}
        @keyframes d1{to{transform:translate(70px,50px) scale(1.12)}}
        @keyframes d2{to{transform:translate(-50px,-70px) scale(.88)}}
        .pt{position:absolute;border-radius:50%;background:rgba(234,88,12,.45);
          animation:flt linear infinite;bottom:0}
        @keyframes flt{0%{transform:translateY(0) scale(1);opacity:0}
          10%{opacity:1}90%{opacity:.3}100%{transform:translateY(-100vh) scale(.2);opacity:0}}
        .card{position:relative;z-index:10;width:min(430px,94vw);
          background:rgba(12,12,14,.9);border:1px solid rgba(234,88,12,.15);
          border-radius:26px;padding:42px 38px;backdrop-filter:blur(28px);
          box-shadow:0 0 0 1px rgba(255,255,255,.04),0 40px 80px rgba(0,0,0,.7),0 0 100px rgba(234,88,12,.07);
          animation:su .55s cubic-bezier(.16,1,.3,1) both}
        @keyframes su{from{opacity:0;transform:translateY(28px) scale(.96)}to{opacity:1;transform:none}}
        .logo{display:flex;align-items:center;gap:11px;margin-bottom:30px}
        .logo-ic{width:44px;height:44px;border-radius:14px;
          background:linear-gradient(135deg,#ea580c,#9a3412);
          display:flex;align-items:center;justify-content:center;font-size:22px;
          box-shadow:0 4px 20px rgba(234,88,12,.4)}
        .logo-tx{font-family:'Syne',sans-serif;font-weight:800;font-size:21px;color:#fff;letter-spacing:-.04em}
        .logo-st{font-size:11px;color:#52525b;font-weight:400;margin-top:1px}
        .ttl{font-family:'Syne',sans-serif;font-weight:700;font-size:25px;
          color:#fafafa;letter-spacing:-.05em;margin-bottom:5px}
        .sub{font-size:13px;color:#71717a;margin-bottom:26px}
        .tabs{display:flex;gap:4px;background:rgba(255,255,255,.04);
          border-radius:13px;padding:4px;margin-bottom:26px}
        .tab{flex:1;padding:9px;background:none;border:none;border-radius:10px;
          font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;
          cursor:pointer;transition:all .2s;color:#71717a}
        .tab.on{background:linear-gradient(135deg,#ea580c,#c2410c);color:#fff;
          box-shadow:0 2px 10px rgba(234,88,12,.38)}
        .fld{margin-bottom:15px}
        .fld label{display:block;margin-bottom:6px;font-size:11.5px;font-weight:500;
          color:#71717a;letter-spacing:.05em;text-transform:uppercase}
        .iw{position:relative}
        .iw svg{position:absolute;left:14px;top:50%;transform:translateY(-50%);pointer-events:none}
        .iw input{width:100%;padding:12px 14px 12px 42px;
          background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);
          border-radius:12px;color:#fafafa;font-family:'DM Sans',sans-serif;
          font-size:14px;outline:none;transition:all .2s}
        .iw input::placeholder{color:#3f3f46}
        .iw input:focus{border-color:rgba(234,88,12,.5);background:rgba(234,88,12,.05);
          box-shadow:0 0 0 3px rgba(234,88,12,.1)}
        .pt-btn{position:absolute;right:13px;top:50%;transform:translateY(-50%);
          background:none;border:none;cursor:pointer;color:#52525b;padding:3px;transition:color .2s}
        .pt-btn:hover{color:#a1a1aa}
        .forgot{text-align:right;margin:-4px 0 14px}
        .forgot button{background:none;border:none;cursor:pointer;
          color:#52525b;font-size:12px;transition:color .15s}
        .forgot button:hover{color:#ea580c}
        .btn{width:100%;padding:13px;border:none;border-radius:13px;
          background:linear-gradient(135deg,#ea580c,#c2410c);
          color:#fff;font-family:'Syne',sans-serif;font-size:15px;font-weight:700;
          cursor:pointer;margin-top:6px;transition:all .2s;
          box-shadow:0 4px 18px rgba(234,88,12,.32);
          display:flex;align-items:center;justify-content:center;gap:9px}
        .btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 8px 28px rgba(234,88,12,.48)}
        .btn:active:not(:disabled){transform:none}
        .btn:disabled{opacity:.55;cursor:not-allowed}
        .spin{width:18px;height:18px;border-radius:50%;
          border:2.5px solid rgba(255,255,255,.25);border-top-color:#fff;
          animation:sp .65s linear infinite}
        @keyframes sp{to{transform:rotate(360deg)}}
        .err{padding:11px 14px;border-radius:11px;margin-bottom:15px;
          background:rgba(220,38,38,.1);border:1px solid rgba(220,38,38,.2);
          color:#fca5a5;font-size:13px;display:flex;align-items:center;gap:8px}
        .ok{padding:11px 14px;border-radius:11px;margin-bottom:15px;
          background:rgba(22,163,74,.1);border:1px solid rgba(22,163,74,.2);
          color:#86efac;font-size:13px;display:flex;align-items:center;gap:8px}
        .foot{text-align:center;margin-top:18px;font-size:12px;color:#3f3f46}
        .foot button{background:none;border:none;cursor:pointer;
          color:#ea580c;font-size:12px;font-weight:600;
          text-decoration:underline;text-underline-offset:2px}
      `}</style>

      <div className="scene">
        <div className="orb o1"/><div className="orb o2"/>
        {particles.map(p=>(
          <div key={p.id} className="pt" style={{
            left:p.x+'%',width:p.size+'px',height:p.size+'px',
            animationDuration:p.dur+'s',animationDelay:p.delay+'s'}}/>
        ))}

        <div className="card">
          <div className="logo">
            <div className="logo-ic">🛍️</div>
            <div>
              <div className="logo-tx">Wohtech</div>
              <div className="logo-st">PDV — Sistema de Vendas</div>
            </div>
          </div>

          <div className="ttl">{L.title}</div>
          <div className="sub">{L.sub}</div>

          {mode !== 'reset' && (
            <div className="tabs">
              <button className={`tab${mode==='login'?' on':''}`}
                onClick={()=>{setMode('login');setError('');setSuccess('')}}>Entrar</button>
              <button className={`tab${mode==='register'?' on':''}`}
                onClick={()=>{setMode('register');setError('');setSuccess('')}}>Criar conta</button>
            </div>
          )}

          {error && <div className="err">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            {error}
          </div>}
          {success && <div className="ok">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            {success}
          </div>}

          {mode === 'register' && (
            <div className="fld">
              <label>Seu nome</label>
              <div className="iw">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#52525b" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <input type="text" placeholder="João Silva" value={nome}
                  onChange={e=>setNome(e.target.value)} onKeyDown={handleKey} autoFocus/>
              </div>
            </div>
          )}

          <div className="fld">
            <label>E-mail</label>
            <div className="iw">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#52525b" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2,4 12,13 22,4"/></svg>
              <input type="email" placeholder="seu@email.com" value={email}
                onChange={e=>setEmail(e.target.value)} onKeyDown={handleKey}
                autoFocus={mode!=='register'}/>
            </div>
          </div>

          {mode !== 'reset' && (
            <div className="fld">
              <label>Senha</label>
              <div className="iw">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#52525b" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
                <input type={showPass?'text':'password'}
                  placeholder={mode==='register'?'Mínimo 6 caracteres':'Sua senha'}
                  value={password} onChange={e=>setPassword(e.target.value)}
                  onKeyDown={handleKey} style={{paddingRight:'44px'}}/>
                <button className="pt-btn" onClick={()=>setShowPass(v=>!v)}>
                  {showPass
                    ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
            </div>
          )}

          {mode === 'login' && (
            <div className="forgot">
              <button onClick={()=>{setMode('reset');setError('');setSuccess('')}}>Esqueceu a senha?</button>
            </div>
          )}

          <button className="btn" onClick={submit} disabled={loading}>
            {loading ? <div className="spin"/> : L.btn}
          </button>

          {mode === 'reset' && (
            <div className="foot" style={{marginTop:16}}>
              Lembrou a senha?{' '}
              <button onClick={()=>{setMode('login');setError('');setSuccess('')}}>Voltar ao login</button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
