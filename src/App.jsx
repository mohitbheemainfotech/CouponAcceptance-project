import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuth } from './Context/UseAuth.jsx'
import { AuthProvider } from './Context/AuthContext.jsx'
import Login from './pages/Login.jsx'
import Billing from './pages/Billing.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import ApproveCoupon from './pages/ApproveCoupen.jsx'
import Navbar from './components/Navbar.jsx'
import Register from './pages/Register.jsx'

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/billing" replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/billing" /> : <Login />} />
        <Route path="/register" element={<Register/>}/>
        <Route path="/billing" element={<PrivateRoute><Billing /></PrivateRoute>} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/approve/:token" element={<ApproveCoupon />} />
        <Route path="*" element={<Navigate to={user ? '/billing' : '/login'} replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <AppRoutes />
     
    </AuthProvider>
  )
}
