
import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

type Status = 'loading' | 'allowed' | 'denied'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading')

  useEffect(() => {
    let active = true

    async function checkAdmin() {
      const { data: { session } } = await supabase.auth.getSession()

      if (!session) {
        if (active) setStatus('denied')
        return
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('user_id', session.user.id)
        .single()

      if (error || profile?.role !== 'admin') {
        await supabase.auth.signOut()
        if (active) setStatus('denied')
        return
      }

      if (active) setStatus('allowed')
    }

    checkAdmin()

    return () => {
      active = false
    }
  }, [])

  if (status === 'loading') {
    return <p>Memeriksa akses admin...</p>
  }

  if (status === 'denied') {
    return <Navigate to="/admin/login" replace />
  }

  return <>{children}</>
}

export default ProtectedRoute
