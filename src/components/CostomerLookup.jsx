import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../utils/api'

export default function CustomerLookup({
  phone,
  setPhone,
  name,
  setName,
  customer,
  setCustomer,
  subtotal,
  onNext,
  onBack
}) {
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const fmt = (n) => Number(n).toLocaleString('en-IN')

  const handleLookup = async () => {
    if (phone.length !== 10) {
      toast.error('Enter valid 10-digit number')
      return
    }

    setLoading(true)

    try {
      const { data } = await api.get(`/customers/phone/${phone}`)
      setCustomer(data.customer)
      setName(data.customer.name)
      setSearched(true)

      const eligible = data.customer.coupons.filter(
        (c) => !c.isUsed && (c.couponId?.minOrderAmount || 0) <= subtotal
      ).length

      toast.success(`Customer found! ${eligible} coupon(s) eligible.`)
    } catch (err) {
      if (err.response?.status === 404) {
        setCustomer(null)
        setSearched(true)
        toast('New customer — no coupons found', { icon: 'ℹ️' })
      } else {
        toast.error('Lookup failed')
      }
    } finally {
      setLoading(false)
    }
  }

  const eligibleCount = customer
    ? customer.coupons.filter(
        (c) => !c.isUsed && (c.couponId?.minOrderAmount || 0) <= subtotal
      ).length
    : 0

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Form Card */}
      <div className="bg-white p-6 rounded-2xl shadow-md">
        <h2 className="text-xl font-semibold mb-4">👤 Customer Details</h2>

        {/* Name */}
        <div className="mb-4">
          <label className="text-sm text-gray-600 mb-1 block">
            Customer Name
          </label>
          <input
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
            placeholder="Enter customer name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {/* Phone */}
        <div>
          <label className="text-sm text-gray-600 mb-1 block">
            Mobile Number *
          </label>

          <div className="flex gap-3">
            <input
              className="flex-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
              type="tel"
              placeholder="10-digit mobile number"
              maxLength={10}
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, ''))
              }
              onKeyDown={(e) =>
                e.key === 'Enter' && handleLookup()
              }
            />

            <button
              onClick={handleLookup}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg whitespace-nowrap"
            >
              {loading ? 'Searching...' : 'Check Coupons'}
            </button>
          </div>

          <p className="text-xs text-gray-400 mt-2">
            Test: 9876543210, 8765432109, 9999999999, 7654321098
          </p>
        </div>
      </div>

      {/* Customer Found */}
      {searched && customer && (
        <div className="bg-white p-6 rounded-2xl shadow-md border-2 border-green-500">

          {/* Header */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-lg">
                {customer.name[0].toUpperCase()}
              </div>

              <div>
                <h3 className="font-semibold text-lg">
                  {customer.name}
                </h3>
                <p className="text-sm text-gray-500">
                  {customer.phone}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span
                className={`text-xs px-3 py-1 rounded-full ${
                  eligibleCount > 0
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {customer.coupons.length} coupons
              </span>

              <p className="text-xs text-gray-500 mt-1">
                {eligibleCount} eligible
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gray-50 p-3 rounded-xl text-center">
              <p className="text-xs text-gray-500">Orders</p>
              <h4 className="text-lg font-bold">
                {customer.totalOrders}
              </h4>
            </div>

            <div className="bg-gray-50 p-3 rounded-xl text-center">
              <p className="text-xs text-gray-500">Spent</p>
              <h4 className="text-lg font-bold">
                ₹{fmt(customer.totalSpent)}
              </h4>
            </div>

            <div className="bg-gray-50 p-3 rounded-xl text-center">
              <p className="text-xs text-gray-500">Coupons</p>
              <h4 className="text-lg font-bold text-green-600">
                {eligibleCount} eligible
              </h4>
            </div>
          </div>
        </div>
      )}

      {/* Not Found */}
      {searched && !customer && (
        <div className="bg-yellow-100 text-yellow-700 px-4 py-3 rounded-lg">
          No registered customer found for {phone}. Proceeding as walk-in customer.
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
          onClick={onNext}
          className="flex-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl"
        >
          Next: Check Coupons →
        </button>
      </div>
    </div>
  )
}