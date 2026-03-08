'use client'
import { createClient } from '../lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function PDVClient({ user, profile }) {
  const router  = useRouter()
  const supabase = createClient()

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const displayName = profile?.nome || user.email.split('@')[0]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#09090b' }}>
      {/* Barra de usuário */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 20px',
        background: 'rgba(15,15,17,.95)',
        borderBottom: '1px solid rgba(234,88,12,.12)',
        flexShrink: 0, zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: 'linear-gradient(135deg,#ea580c,#9a3412)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14,
          }}>🛍️</div>
          <span style={{ fontWeight: 700, fontSize: 14, color: '#fff', letterSpacing: '-.02em' }}>
            Wohtech PDV
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 12, color: '#71717a' }}>
            👋 {displayName}
          </span>
          <button onClick={logout} style={{
            background: 'rgba(234,88,12,.1)',
            border: '1px solid rgba(234,88,12,.25)',
            borderRadius: 8, padding: '5px 14px',
            color: '#f97316', fontSize: 12, fontWeight: 600,
            cursor: 'pointer', transition: 'all .2s',
          }}
            onMouseEnter={e => { e.target.style.background = 'rgba(234,88,12,.2)' }}
            onMouseLeave={e => { e.target.style.background = 'rgba(234,88,12,.1)' }}>
            Sair
          </button>
        </div>
      </div>

      {/* PDV App via iframe — permite usar React CDN + Babel sem conflito com Next.js */}
      <iframe
        src="/pdv-app.html"
        style={{ flex: 1, border: 'none', width: '100%', display: 'block' }}
        title="Wohtech PDV"
        allow="downloads"
      />
    </div>
  )
}
