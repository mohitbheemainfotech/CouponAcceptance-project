import { useEffect, useState, useRef } from 'react'
import toast from 'react-hot-toast'
import api from '../utils/api.js'

export default function QRApproval({
  qrImage,
  qrToken,
  selectedCoupon,
  subtotal,
  discount,
  onResponse,
  onBack
}) {
  const [status, setStatus] = useState('pending')
  const [timer, setTimer] = useState(600)

  const pollRef = useRef(null)
  const timerRef = useRef(null)
  const onResponseRef = useRef(onResponse) // ✅ FIX

  const fmt = (n) => Number(n).toLocaleString('en-IN')

  // ✅ keep latest function
  useEffect(() => {
    onResponseRef.current = onResponse
  }, [onResponse])

  useEffect(() => {
    // Poll API
    pollRef.current = setInterval(async () => {
      try {
        const { data } = await api.get(`/qr/status/${qrToken}`)

        if (data.status !== 'pending') {
          clearInterval(pollRef.current)
          clearInterval(timerRef.current)
          setStatus(data.status)

          if (data.status === 'approved') {
            toast.success('Customer approved the discount!')
            setTimeout(() => onResponseRef.current(true), 1200)
          } else {
            toast.error('Customer declined or expired.')
            setTimeout(() => onResponseRef.current(false), 1200)
          }
        }
      } catch (err) {
        console.log('Polling error:', err) // ✅ FIX (no empty block)
      }
    }, 3000)

    // Timer
    timerRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current)
          return 0
        }
        return t - 1
      })
    }, 1000)

    return () => {
      clearInterval(pollRef.current)
      clearInterval(timerRef.current)
    }
  }, [qrToken]) // ✅ no warning now

  const mins = String(Math.floor(timer / 60)).padStart(2, '0')
  const secs = String(timer % 60).padStart(2, '0')

  const statusUI = {
    pending: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    declined: 'bg-red-100 text-red-700',
    expired: 'bg-red-100 text-red-700'
  }

  const statusText = {
    pending: '⏳ Waiting for customer...',
    approved: '✅ Approved! Applying discount...',
    declined: '❌ Declined by customer',
    expired: '⌛ QR expired'
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      <div className="bg-white p-6 rounded-2xl shadow-md">
        <h2 className="text-xl font-semibold mb-4">📱 QR Approval</h2>

        <div className="flex flex-wrap gap-6">

          {/* QR */}
          <div className="flex flex-col items-center border rounded-xl p-4">
            <p className="text-sm text-gray-500 mb-2">Scan to Approve</p>

            {qrImage && (
              <img src={qrImage} alt="QR" className="w-48 h-48 rounded-lg" />
            )}

            <p className="text-xs text-gray-400 mt-2 font-mono">
              {qrToken?.slice(0, 12)}...
            </p>

            <div className={`mt-3 text-lg font-bold ${timer < 60 ? 'text-red-600' : 'text-blue-600'}`}>
              ⏱ {mins}:{secs}
            </div>
          </div>

          {/* Details */}
          <div className="flex-1 grid gap-3 min-w-full">

            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-xs text-gray-500">Coupon</p>
              <h3 className="font-bold text-lg text-blue-600 font-mono">
                {selectedCoupon?.code}
              </h3>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-xs text-gray-500">Discount</p>
              <h3 className="font-bold text-green-600 text-lg">
                ₹{fmt(discount)}
              </h3>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-xs text-gray-500">Subtotal</p>
              <h3 className="font-bold">
                ₹{fmt(subtotal)}
              </h3>
            </div>

            <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
              <p className="text-xs text-gray-500">Final Amount</p>
              <h3 className="font-bold text-blue-700 text-xl">
                ₹{fmt(subtotal - discount)}
              </h3>
            </div>

          </div>
        </div>

        <div className={`mt-5 text-center py-2 rounded-lg font-medium ${statusUI[status]}`}>
          {statusText[status]}
        </div>

        {status === 'pending' && (
          <div className="mt-3 text-xs text-gray-500 text-center">
            For testing: open{' '}
            <a
              href={`/approve/${qrToken}`}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600 underline"
            >
              /approve/{qrToken?.slice(0, 10)}...
            </a>
          </div>
        )}
      </div>

      {status === 'pending' && (
        <button
          onClick={onBack}
          className="w-full bg-gray-200 hover:bg-gray-300 py-3 rounded-xl"
        >
          ← Cancel QR
        </button>
      )}
    </div>
  )
}