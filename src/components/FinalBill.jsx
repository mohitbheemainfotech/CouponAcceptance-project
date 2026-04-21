import { useState } from 'react'

export default function FinalBill({
  items,
  subtotal,
  discount,
  couponCode,
  customer,
  customerName,
  customerPhone,
  finalStatus,
  onReset
}) {
  const fmt = (n) => Number(n).toLocaleString('en-IN')
  const finalAmount = subtotal - (discount || 0)

  // ✅ generate once (no error)
  const [billNo] = useState(() =>
    'BILL' + Math.floor(Math.random() * 90000 + 10000)
  )

  const [now] = useState(() => new Date())

  const handlePrint = () => window.print()

  return (
    <div className="max-w-md mx-auto space-y-4">

      {/* Status */}
      {finalStatus === 'approved' && (
        <div className="bg-green-100 text-green-700 text-center py-2 rounded-lg font-semibold">
          ✅ Discount Applied! Customer saves ₹{fmt(discount)}
        </div>
      )}

      {finalStatus === 'declined' && (
        <div className="bg-red-100 text-red-700 text-center py-2 rounded-lg font-semibold">
          ❌ Discount Declined — Full price charged
        </div>
      )}

      {finalStatus === 'completed' && (
        <div className="bg-blue-100 text-blue-700 text-center py-2 rounded-lg font-semibold">
          ✅ Bill completed — No coupon applied
        </div>
      )}

      {/* Receipt */}
      <div className="bg-white p-5 rounded-xl shadow-md text-sm">

        {/* Header */}
        <div className="text-center border-b pb-3 mb-3">
          <h2 className="text-lg font-bold">🧾 SHOP RECEIPT</h2>
          <p className="text-xs text-gray-500">{billNo}</p>
          <p className="text-xs text-gray-500">
            {now.toLocaleDateString('en-IN')} {now.toLocaleTimeString('en-IN')}
          </p>
        </div>

        {/* Customer */}
        {(customerName || customerPhone) && (
          <div className="border-b pb-2 mb-2">
            <div className="flex justify-between">
              <span>Customer</span>
              <span>{customer?.name || customerName || 'Walk-in'}</span>
            </div>

            {customerPhone && (
              <div className="flex justify-between">
                <span>Mobile</span>
                <span>{customerPhone}</span>
              </div>
            )}
          </div>
        )}

        {/* Items */}
        <div className="mb-2">
          {items.map((item, i) => (
            <div key={i} className="flex justify-between">
              <span>
                {item.name} {item.quantity > 1 && `x${item.quantity}`}
              </span>
              <span>₹{fmt(item.total)}</span>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="border-t pt-2 space-y-1">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>₹{fmt(subtotal)}</span>
          </div>

          {/* ✅ couponCode used */}
          {discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>
                Discount
                {couponCode && (
                  <span className="ml-2 text-xs bg-green-100 px-2 rounded">
                    {couponCode}
                  </span>
                )}
              </span>
              <span>- ₹{fmt(discount)}</span>
            </div>
          )}

          <div className="flex justify-between font-bold">
            <span>Total</span>
            <span>₹{fmt(finalAmount)}</span>
          </div>
        </div>

        {/* Savings */}
        {discount > 0 && (
          <div className="text-center text-green-600 mt-2">
            🎉 You saved ₹{fmt(discount)}
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-xs text-gray-400 mt-3">
          Thank you ❤️ Visit again
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">

        <button
          onClick={handlePrint}
          className="flex-1 border py-2 rounded"
        >
          🖨️ Print
        </button>

        {/* ✅ onReset used */}
        <button
          onClick={onReset}
          className="flex-1 bg-blue-600 text-white py-2 rounded"
        >
          New Bill
        </button>

      </div>
    </div>
  )
}