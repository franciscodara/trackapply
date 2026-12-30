import React, { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Globe, CheckCircle2, ArrowLeft, Send } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Navbar } from '../components/layout/Navbar'

declare global {
  interface Window {
    chrome?: any
  }
}

export const ExtensionAuthPage: React.FC = () => {
  const { user, session, loading } = useAuth()
  const [status, setStatus] = useState<'sending' | 'success' | 'error'>(
    'sending'
  )

  useEffect(() => {
    if (!loading && session) {
      sendTokenToExtension()
    }
  }, [loading, session])

  // Só considera sincronizado quando a extensão confirma (ACK); senão reenvia e acusa erro
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== window || e.data?.type !== 'TRACKAPPLY_AUTH_ACK') return
      setStatus(e.data.success ? 'success' : 'error')
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const sendTokenToExtension = () => {
    setStatus('sending')
    try {
      const payload = {
        type: 'TRACKAPPLY_AUTH_TOKEN',
        session: {
          access_token: session?.access_token,
          refresh_token: session?.refresh_token,
          expires_at: session?.expires_at,
          user: {
            id: user?.id,
            email: user?.email,
          },
        },
      }

      // 1. Post message to window for Content Script interception
      window.postMessage(payload, '*')

      // 2. Also send via chrome.runtime if extension API is exposed
      if (typeof window !== 'undefined' && window.chrome?.runtime?.sendMessage) {
        try {
          window.chrome.runtime.sendMessage(payload)
        } catch {
          // Extension might not be listening directly via runtime message
        }
      }

      // Reenvia (content script pode não estar pronto) e, sem ACK, marca erro
      setTimeout(() => window.postMessage(payload, '*'), 1000)
      setTimeout(() => setStatus((s) => (s === 'sending' ? 'error' : s)), 4000)
    } catch {
      setStatus('error')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        Carregando sessão...
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth?redirectTo=/extension-auth" replace />
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-3xl bg-slate-900/90 border border-slate-800 p-8 shadow-2xl text-center relative overflow-hidden">
          {/* Decorative glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mb-6">
            <Globe className="w-8 h-8 text-emerald-400" />
          </div>

          <h1 className="text-2xl font-bold text-white tracking-tight">
            Sincronização com Extensão
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Comunicação do token de sessão autenticado com a sua extensão
            TrackApply do LinkedIn.
          </p>

          <div className="my-8 p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-left space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Usuário conectado:</span>
              <span className="font-semibold text-slate-200">
                {user.email}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Status do token:</span>
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  status === 'success'
                    ? 'text-emerald-400'
                    : status === 'error'
                    ? 'text-rose-400'
                    : 'text-indigo-400'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {status === 'success'
                  ? 'Sincronizado p/ Extensão'
                  : status === 'error'
                  ? 'Erro ao Enviar'
                  : 'Sincronizando...'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={sendTokenToExtension}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Send className="w-4 h-4 text-emerald-400" />
              Reenviar Token
            </button>

            <Link
              to="/"
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar para o Kanban
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
