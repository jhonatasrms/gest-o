'use client'
import { createClient } from '../lib/supabase/client'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'

// The main PDV system runs fully client-side
// Logout button injected into the Topbar area via prop
export default function PDVApp({ user, profile }) {
  const router = useRouter()
  const supabase = createClient()

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Thin auth bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
        padding: '6px 16px', background: '#09090b', borderBottom: '1px solid #1c1917',
        gap: 12, flexShrink: 0,
      }}>
        <span style={{ fontSize: 12, color: '#71717a' }}>
          {profile?.nome || user.email}
        </span>
        <button onClick={logout} style={{
          background: 'rgba(234,88,12,.12)', border: '1px solid rgba(234,88,12,.2)',
          borderRadius: 8, padding: '4px 12px', color: '#ea580c',
          fontSize: 12, fontWeight: 600, cursor: 'pointer',
        }}>
          Sair
        </button>
      </div>

      {/* PDV iframe — isolates the React 18 + legacy single-file app */}
      <iframe
        src="/pdv-app.html"
        style={{ flex: 1, border: 'none', width: '100%' }}
        title="Wohtech PDV"
      />
    </div>
  )
}
