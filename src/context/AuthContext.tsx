import React, { createContext, useContext, useEffect, useState } from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
})

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Sincronização contínua e automática da sessão com a extensão TrackApply
  useEffect(() => {
    if (session && user) {
      const payload = {
        type: 'TRACKAPPLY_AUTH_TOKEN',
        session: {
          access_token: session.access_token,
          refresh_token: session.refresh_token,
          expires_at: session.expires_at,
          user: {
            id: user.id,
            email: user.email,
            name: user.user_metadata?.name || user.email,
          },
        },
      }

      try {
        window.postMessage(payload, '*')
        if (typeof window !== 'undefined' && window.chrome?.runtime?.sendMessage) {
          try {
            window.chrome.runtime.sendMessage(payload)
          } catch {
            // Ignora se não houver listener direto de runtime aberto
          }
        }
      } catch {
        // Falha silenciosa em caso de janela restrita
      }
    }
  }, [session, user])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
