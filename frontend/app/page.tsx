'use client'

import { AuthProvider } from '@/contexts/AuthContext'
import AuthGuard from '@/components/AuthGuard'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'

function RedirectToDashboard() {
  const router = useRouter()
  
  useEffect(() => {
    router.push('/dashboard')
  }, [router])
  
  return null
}

export default function Home() {
  return (
    <AuthProvider>
      <AuthGuard>
        <RedirectToDashboard />
      </AuthGuard>
    </AuthProvider>
  )
}
