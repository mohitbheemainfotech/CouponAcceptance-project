import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../utils/api.js'

export default function CouponSelector({
  customer,
  subtotal,
  selectedCoupon,
  setSelectedCoupon,
  onSendQR,
  onSkip,
  onBack
}) {
  const [manualCode, setManualCode] = useState('')
  const [manualMsg, setManualMsg] = useState(null)
  const [validating, setValidating] = useState(false)

  const fmt = (n) => Number(n).toLocaleString('en-IN')

  const handleSelectCoupon = (c) => {
    const info = c.couponId
    if (!info) return

    const disc =
      info.discountType === 'percentage'
        ? Math.round((subtotal * info.discountValue) / 100)
        : Math.min(info.discountValue, subtotal)

    setSelectedCoupon({ code: c.code, couponId: info._id, discount: disc, info })
    toast.success(`Coupon ${c.code} selected! Save ₹${disc}`)
  }

  const handleManualValidate = async () => {
    if (!manualCode.trim()) {
      toast.error('Enter a coupon code')
      return
    }

    setValidating(true)
    setManualMsg(null)

    try {
      const { data } = await api.post('/coupons/validate', {
        code: manualCode.trim(),
        orderAmount: subtotal
      })

      setSelectedCoupon({
        code: data.coupon.code,
        couponId: data.coupon.id,
        discount: data.discount,
        info: data.coupon
      })

      setManualMsg({ type: 'success', text: data.message })
    } catch (err) {
      setManualMsg({
        type: 'error',
        text: err.response?.data?.message || 'Invalid coupon'
      })
      setSelectedCoupon(null)
    } finally {
      setValidating(false)
    }
  }

  const customerCoupons = customer?.coupons || []

  const eligibleCoupons = customerCoupons.filter(c => {
    const info = c.couponId
    return !c.isUsed && info && (info.minOrderAmount || 0) <= subtotal
  })

  const ineligibleCoupons = customerCoupons.filter(c => {
    const info = c.couponId
    return c.isUsed || !info || (info.minOrderAmount || 0) > subtotal
  })

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Coupons Card */}
      <div className="bg-white p-6 rounded-2xl shadow-md">
        <h2 className="text-xl font-semibold mb-4">🎟️ Customer Coupons</h2>

        {customerCoupons.length === 0 && (
          <div className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-lg">
            No coupons found for this customer.
          </div>
        )}

        {/* Eligible */}
        {eligibleCoupons.map((c, i) => {
          const info = c.couponId

          const disc =
            info.discountType === 'percentage'
              ? Math.round((subtotal * info.discountValue) / 100)
              : Math.min(info.discountValue, subtotal)

          const isSelected = selectedCoupon?.code === c.code

          return (
            <div
              key={i}
              onClick={() => handleSelectCoupon(c)}
              className={`p-4 rounded-xl border cursor-pointer transition mb-3 
                ${isSelected ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50'}
              `}
            >
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-bold tracking-wider">{c.code}</span>

                  <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                    Eligible
                  </span>

                  {isSelected && (
                    <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      Selected
                    </span>
                  )}
                </div>

                <div className="text-right">
                  <div className="font-semibold text-green-600">
                    ₹{fmt(disc)} off
                  </div>

                  <div className="text-xs text-gray-500">
                    {info.discountType === 'percentage'
                      ? `${info.discountValue}%`
                      : `₹${info.discountValue} flat`}
                    {info.minOrderAmount > 0 &&
                      ` · min ₹${fmt(info.minOrderAmount)}`}
                  </div>
                </div>
              </div>

              <div className="text-xs text-gray-500 mt-2">
                {info.description} · Final: ₹{fmt(subtotal - disc)}
              </div>
            </div>
          )
        })}

        {/* Ineligible */}
        {ineligibleCoupons.map((c, i) => {
          const info = c.couponId

          return (
            <div
              key={i}
              className="p-4 rounded-xl border opacity-50 cursor-not-allowed mb-2"
            >
              <div className="flex justify-between">
                <div>
                  <span className="font-bold">{c.code}</span>

                  <span className="ml-2 text-xs bg-gray-200 px-2 py-1 rounded">
                    {c.isUsed
                      ? 'Used'
                      : `Min ₹${fmt(info?.minOrderAmount)}`}
                  </span>
                </div>

                <div className="text-xs text-gray-500">
                  {c.isUsed
                    ? 'Already used'
                    : `Need ₹${fmt((info?.minOrderAmount || 0) - subtotal)} more`}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Manual Input */}
      <div className="bg-white p-6 rounded-2xl shadow-md">
        <h2 className="text-lg font-semibold mb-4">Enter Coupon Code</h2>

        <div className="flex gap-3">
          <input
            className="flex-1 border rounded-lg px-3 py-2 font-mono uppercase focus:ring-2 focus:ring-blue-400 outline-none"
            placeholder="SAVE20"
            value={manualCode}
            onChange={e => setManualCode(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && handleManualValidate()}
          />

          <button
            onClick={handleManualValidate}
            disabled={validating}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            {validating ? 'Checking...' : 'Validate'}
          </button>
        </div>

        {manualMsg && (
          <div
            className={`mt-3 px-4 py-2 rounded-lg text-sm ${
              manualMsg.type === 'success'
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700'
            }`}
          >
            {manualMsg.text}
          </div>
        )}
      </div>

      {/* Selected Coupon */}
      {selectedCoupon && (
        <div className="bg-white p-6 rounded-2xl shadow-md border-2 border-blue-500">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-500 mb-1">Selected Coupon</p>
              <h3 className="text-xl font-bold">{selectedCoupon.code}</h3>
            </div>

            <div className="text-right">
              <div className="text-2xl font-bold text-green-600">
                - ₹{fmt(selectedCoupon.discount)}
              </div>
              <div className="text-sm text-gray-500">
                Final: ₹{fmt(subtotal - selectedCoupon.discount)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Buttons */}
      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 bg-gray-200 hover:bg-gray-300 py-3 rounded-xl"
        >
          ← Back
        </button>

        <button
          onClick={onSkip}
          className="flex-1 bg-yellow-400 hover:bg-yellow-500 py-3 rounded-xl"
        >
          Skip
        </button>

        <button
          onClick={onSendQR}
          disabled={!selectedCoupon}
          className={`flex-2 py-3 rounded-xl text-white ${
            selectedCoupon
              ? 'bg-green-600 hover:bg-green-700'
              : 'bg-gray-400 cursor-not-allowed'
          }`}
        >
          Send QR →
        </button>
      </div>
    </div>
  )
}