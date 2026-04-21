import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../utils/api.js'
import BillForm from '../components/BillForms.jsx'
import CustomerLookup from '../components/CostomerLookup.jsx'
import CouponSelector from '../components/CoupenSelector.jsx'
import QRApproval from '../components/QRApproval.jsx'
import FinalBill from '../components/FinalBill.jsx'

const STEPS = ['Bill', 'Customer', 'Coupons', 'QR Approval', 'Final Bill']

export default function Billing() {
  const [step, setStep] = useState(1)

  const [items, setItems] = useState([
    { name: 'Rice 5kg', quantity: 1, price: 350, total: 350 },
    { name: 'Milk x4', quantity: 1, price: 240, total: 240 },
    { name: 'Bread', quantity: 1, price: 55, total: 55 },
  ])

  const [customer, setCustomer] = useState(null)
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [selectedCoupon, setSelectedCoupon] = useState(null)

  const [billId, setBillId] = useState(null)
  const [qrToken, setQrToken] = useState('')
  const [qrImage, setQrImage] = useState('')
  const [finalStatus, setFinalStatus] = useState('')
  const [discount, setDiscount] = useState(0)

  const subtotal = items.reduce((s, i) => s + i.total, 0)

  /* ================= HANDLERS ================= */

  const handleBillNext = async () => {
    if (items.length === 0) {
      toast.error('Add at least one item')
      return
    }

    try {
      const { data } = await api.post('/bills', {
        items,
        customerPhone,
        customerName: customerName || 'Walk-in Customer'
      })

      setBillId(data.bill._id)
      setStep(2)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating bill')
    }
  }

  const handleCustomerNext = () => {
    if (!customerPhone || customerPhone.length !== 10) {
      toast.error('Enter valid 10-digit mobile number')
      return
    }
    setStep(3)
  }

  const handleSendQR = async () => {
    if (!selectedCoupon) {
      toast.error('Select a coupon first')
      return
    }

    try {
      const disc = selectedCoupon.discount

      const { data } = await api.post('/qr/generate', {
        billId,
        couponCode: selectedCoupon.code,
        discount: disc,
        finalAmount: subtotal - disc,
        customerPhone
      })

      setQrToken(data.token)
      setQrImage(data.qrImage)
      setDiscount(disc)
      setStep(4)

      toast.success('QR sent to customer!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error generating QR')
    }
  }

  const handleQRResponse = async (approved) => {
    const status = approved ? 'approved' : 'declined'
    setFinalStatus(status)

    try {
      await api.patch(`/bills/${billId}/finalize`, {
        discount: approved ? discount : 0,
        couponCode: approved ? selectedCoupon?.code : '',
        couponId: approved ? selectedCoupon?.couponId : null,
        status
      })
    } catch (err) {
      console.error(err)
    }

    setStep(5)
  }

  const handleSkipCoupon = async () => {
    setSelectedCoupon(null)
    setFinalStatus('completed')

    try {
      await api.patch(`/bills/${billId}/finalize`, {
        discount: 0,
        status: 'completed'
      })
    } catch (err) {
      console.error(err)
    }

    setStep(5)
  }

  const handleReset = () => {
    setStep(1)
    setItems([
      { name: 'Rice 5kg', quantity: 1, price: 350, total: 350 },
      { name: 'Milk x4', quantity: 1, price: 240, total: 240 },
      { name: 'Bread', quantity: 1, price: 55, total: 55 },
    ])

    setCustomer(null)
    setCustomerPhone('')
    setCustomerName('')
    setSelectedCoupon(null)
    setBillId(null)
    setQrToken('')
    setQrImage('')
    setFinalStatus('')
    setDiscount(0)
  }

  /* ================= UI ================= */

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">

      {/* STEP BAR */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        {STEPS.map((label, index) => {
          const stepIndex = index + 1
          const isActive = step === stepIndex
          const isDone = step > stepIndex

          return (
            <div key={index} className="flex items-center flex-1 min-w-full">

              <div className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold
                ${isDone ? 'bg-green-600 text-white'
                  : isActive ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-600'}`}>
                {isDone ? '✓' : stepIndex}
              </div>

              <span className={`ml-2 text-sm font-medium
                ${isActive ? 'text-blue-600'
                  : isDone ? 'text-green-600'
                  : 'text-gray-400'}`}>
                {label}
              </span>

              {index !== STEPS.length - 1 && (
                <div className={`flex-1 h-1 mx-2
                  ${isDone ? 'bg-green-500' : 'bg-gray-300'}`} />
              )}

            </div>
          )
        })}
      </div>

      {/* STEPS */}

      {step === 1 && (
        <BillForm items={items} setItems={setItems} subtotal={subtotal} onNext={handleBillNext} />
      )}

      {step === 2 && (
        <CustomerLookup
          phone={customerPhone}
          setPhone={setCustomerPhone}
          name={customerName}
          setName={setCustomerName}
          customer={customer}
          setCustomer={setCustomer}
          subtotal={subtotal}
          onNext={handleCustomerNext}
          onBack={() => setStep(1)}
        />
      )}

      {step === 3 && (
        <CouponSelector
          customer={customer}
          subtotal={subtotal}
          selectedCoupon={selectedCoupon}
          setSelectedCoupon={setSelectedCoupon}
          onSendQR={handleSendQR}
          onSkip={handleSkipCoupon}
          onBack={() => setStep(2)}
        />
      )}

      {step === 4 && (
        <QRApproval
          qrImage={qrImage}
          qrToken={qrToken}
          selectedCoupon={selectedCoupon}
          subtotal={subtotal}
          discount={discount}
          onResponse={handleQRResponse}
          onBack={() => setStep(3)}
        />
      )}

      {step === 5 && (
        <FinalBill
          items={items}
          subtotal={subtotal}
          discount={finalStatus === 'approved' ? discount : 0}
          couponCode={finalStatus === 'approved' ? selectedCoupon?.code : ''}
          customer={customer}
          customerName={customerName}
          customerPhone={customerPhone}
          finalStatus={finalStatus}
          onReset={handleReset}
        />
      )}

    </div>
  )
}