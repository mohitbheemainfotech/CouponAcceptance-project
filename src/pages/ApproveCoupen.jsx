import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'

export default function ApproveCoupon() {
  const { token } = useParams()
  const [session, setSession] = useState(null)
  const [status, setStatus] = useState('loading')
  const [responded, setResponded] = useState(false)
  const [decision, setDecision] = useState('')

  const fmt = (n) => Number(n).toLocaleString('en-IN')

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get(`/api/qr/session/${token}`)
        setSession(data.session)
        setStatus('ready')
      } catch (err) {
        if (err.response?.status === 410) setStatus('expired')
        else if (err.response?.status === 400) {
          setStatus('done')
          setDecision(err.response.data.status)
        } else setStatus('invalid')
      }
    }
    load()
  }, [token])

  const handleDecision = async (action) => {
    try {
      await axios.post(`/api/qr/respond/${token}`, { action })
      setDecision(action === 'approve' ? 'approved' : 'declined')
      setResponded(true)
    } catch (err) {
      alert(err.response?.data?.message || 'Error responding')
    }
  }

  /* ================= STATES ================= */

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-6 rounded-2xl shadow text-center">
          <div className="text-4xl mb-3">⏳</div>
          <div className="text-lg font-bold">Loading...</div>
        </div>
      </div>
    )
  }

  if (status === 'expired') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-6 rounded-2xl shadow text-center max-w-sm">
          <div className="text-5xl mb-3">⌛</div>
          <h2 className="text-xl font-bold mb-2">QR Expired</h2>
          <p className="text-gray-500 text-sm">
            This QR code has expired. Ask cashier to generate a new one.
          </p>
        </div>
      </div>
    )
  }

  if (status === 'invalid') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-6 rounded-2xl shadow text-center max-w-sm">
          <div className="text-5xl mb-3">❌</div>
          <h2 className="text-xl font-bold mb-2">Invalid QR</h2>
          <p className="text-gray-500 text-sm">
            This QR code is not valid.
          </p>
        </div>
      </div>
    )
  }

  if (responded || status === 'done') {
    const isApproved = decision === 'approved' || decision === 'approve'

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-6 rounded-2xl shadow text-center max-w-sm w-full">
          <div className="text-6xl mb-4">
            {isApproved ? '✅' : '❌'}
          </div>

          <h2 className="text-xl font-bold mb-2">
            {isApproved ? 'Discount Approved!' : 'Discount Declined'}
          </h2>

          <p className="text-gray-600 text-sm mb-4">
            {isApproved
              ? `₹${fmt(session?.discount || 0)} discount applied successfully.`
              : 'No discount applied. Full amount will be charged.'}
          </p>

          {isApproved && session && (
            <div className="bg-green-100 border border-green-300 rounded-xl p-4 mb-4">
              <p className="text-sm text-gray-600">You saved</p>
              <p className="text-2xl font-bold text-green-700">
                ₹{fmt(session.discount)}
              </p>
              <p className="text-sm text-gray-600">
                Final: ₹{fmt(session.finalAmount)}
              </p>
            </div>
          )}

          <p className="text-xs text-gray-400">
            You can close this tab now.
          </p>
        </div>
      </div>
    )
  }

  /* ================= MAIN SCREEN ================= */

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white p-6 rounded-2xl shadow max-w-md w-full text-center">

        <p className="text-sm text-gray-400 mb-1">
          Shop Discount Approval
        </p>

        <h2 className="text-xl font-bold mb-3">
          Apply Coupon?
        </h2>

        <div className="inline-block bg-blue-100 text-blue-700 font-mono font-bold text-lg px-4 py-1 rounded-lg mb-4 tracking-widest">
          {session?.couponCode}
        </div>

        {/* Amount Box */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-gray-100 p-3 rounded-xl">
            <p className="text-xs text-gray-500">Discount</p>
            <p className="text-lg font-bold text-green-600">
              ₹{fmt(session?.discount)}
            </p>
          </div>

          <div className="bg-gray-100 p-3 rounded-xl">
            <p className="text-xs text-gray-500">You Pay</p>
            <p className="text-lg font-bold text-blue-600">
              ₹{fmt(session?.finalAmount)}
            </p>
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-6">
          Do you want to apply this coupon and save ₹{fmt(session?.discount)}?
        </p>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => handleDecision('decline')}
            className="flex-1 py-3 rounded-xl border-2 border-red-600 text-red-600 font-semibold hover:bg-red-50 transition"
          >
            ❌ Decline
          </button>

          <button
            onClick={() => handleDecision('approve')}
            className="flex-1 py-3 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700 transition"
          >
            ✅ Approve
          </button>
        </div>

        <p className="text-xs text-gray-400 mt-4">
          Token: {token?.slice(0, 18)}...
        </p>

      </div>
    </div>
  )
}