import React from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, useAuth } from './context/AuthContext'
import { KanbanBoardPage } from './pages/KanbanBoardPage'
import { LandingPage } from './pages/LandingPage'
import { AuthPage } from './pages/AuthPage'
import { ExtensionAuthPage } from './pages/ExtensionAuthPage'
import { ProfilePage } from './pages/ProfilePage'
import { PrivacyPage } from './pages/PrivacyPage'
import { SupportPage } from './pages/SupportPage'
import { CheckoutSuccessPage } from './pages/CheckoutSuccessPage'
import { AdminPage } from './pages/AdminPage'
import { AdminGuard } from './components/layout/AdminGuard'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 1000 * 30,
    },
  },
})

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        Autenticando...
      </div>
    )
  }

  if (!user) {
    return (
      <Navigate
        to={`/auth?redirectTo=${encodeURIComponent(
          location.pathname + location.search
        )}`}
        replace
      />
    )
  }

  return <>{children}</>
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/board"
              element={
                <ProtectedRoute>
                  
                    <KanbanBoardPage />
                  
                </ProtectedRoute>
              }
            />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/extension-auth" element={<ExtensionAuthPage />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  
                    <ProfilePage />
                  
                </ProtectedRoute>
              }
            />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminGuard>
                    <AdminPage />
                  </AdminGuard>
                </ProtectedRoute>
              }
            />
            {/* Doações */}
            <Route
              path="/apoiar"
              element={
                <ProtectedRoute>
                  <SupportPage />
                </ProtectedRoute>
              }
            />
            {/* Links antigos de planos → apoio */}
            <Route path="/planos" element={<Navigate to="/apoiar" replace />} />
            <Route
              path="/checkout/sucesso"
              element={
                <ProtectedRoute>
                  <CheckoutSuccessPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}
