import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ROLES } from './utils/roles'

import Navbar      from './components/Navbar'
import RoleProtectedRoute from './components/RoleProtectedRoute'

import HomePage              from './pages/HomePage'
import LoginPage             from './pages/LoginPage'
import RegisterPage          from './pages/RegisterPage'
import ContactPage           from './pages/ContactPage'
import MyRequestsPage        from './pages/MyRequestsPage'
import DashboardPage         from './pages/DashboardPage'
import AdminPage             from './pages/AdminPage'
import DeveloperDashboardPage from './pages/DeveloperDashboardPage'

/* Shared layout with Navbar */
function MainLayout() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
    </>
  )
}

/* Redirect authenticated users away from /login and /register */
function GuestRoute() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) return <Navigate to="/" replace />
  return <Outlet />
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes with shared navbar */}
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />

        {/* Guest-only */}
        <Route element={<GuestRoute />}>
          <Route path="login"    element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        {/* Customer routes */}
        <Route element={<RoleProtectedRoute allowedRoles={[ROLES.CUSTOMER]} />}>
          <Route path="contact"     element={<ContactPage />} />
          <Route path="my-requests" element={<MyRequestsPage />} />
        </Route>
      </Route>

      {/* Standalone pages (own navbar) */}
      <Route element={<RoleProtectedRoute allowedRoles={[ROLES.MANAGER]} />}>
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="admin"     element={<AdminPage />} />
      </Route>

      <Route element={<RoleProtectedRoute allowedRoles={[ROLES.DEVELOPER]} />}>
        <Route path="developer-dashboard" element={<DeveloperDashboardPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
