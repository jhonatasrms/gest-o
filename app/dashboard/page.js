import { createClient } from '../../lib/supabase/server'
import { redirect } from 'next/navigation'
import PDVClient from '../../components/PDVClient'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('nome, loja')
    .eq('id', user.id)
    .single()

  return <PDVClient user={user} profile={profile} />
}
