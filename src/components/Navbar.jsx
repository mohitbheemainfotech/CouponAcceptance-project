import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../Context/UseAuth.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path) =>
    location.pathname === path
      ? 'bg-white/30 text-white'
      : 'text-white/80 hover:bg-white/20'

  return (
    <nav className="bg-blue-600 text-white px-6 py-3 shadow-md flex justify-between items-center">

      {/* Logo / Title */}
      <h1 className="text-lg font-bold tracking-wide">
        🎟️ Coupon System
      </h1>

      {/* Right Side */}
      <div className="flex items-center gap-3">

        {user?.role === 'admin' && (
          <>
            <button
              onClick={() => navigate('/billing')}
              className={`px-3 py-1.5 rounded-lg transition ${isActive('/billing')}`}
            >
              Billing
            </button>

            <button
              onClick={() => navigate('/admin')}
              className={`px-3 py-1.5 rounded-lg transition ${isActive('/admin')}`}
            >
              Admin Panel
            </button>
          </>
        )}

        {/* User Info */}
        <div className="hidden sm:block text-sm text-white/90">
          {user?.name} ({user?.role})
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg transition"
        >
          Logout
        </button>
      </div>
    </nav>
  )
}