import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import api from '../utils/api'

const TABS = ['Dashboard', 'Coupons', 'Customers']

export default function AdminDashboard() {
  const [tab, setTab] = useState('Dashboard')
  const [coupons, setCoupons] = useState([])
  const [customers, setCustomers] = useState([])

  const [stats, setStats] = useState({
    totalBills: 0,
    totalRevenue: 0,
    totalDiscount: 0,
    activeCoupons: 0
  })

  const [couponForm, setCouponForm] = useState({
    code: '',
    discountValue: '',
    expiryDate: ''
  })

  const [custForm, setCustForm] = useState({ name: '', phone: '' })
  const [assignForm, setAssignForm] = useState({ customerId: '', couponCode: '' })

  const fmt = (n) => Number(n).toLocaleString('en-IN')

  /* ================= FETCH ================= */
  const fetchAll = useCallback(async () => {
    try {
      const [cr, cust, bl] = await Promise.all([
        api.get('/coupons'),
        api.get('/customers'),
        api.get('/bills')
      ])

      setCoupons(cr.data.coupons)
      setCustomers(cust.data.customers)

      const completed = bl.data.bills.filter(b =>
        ['approved', 'completed', 'declined'].includes(b.status)
      )

      setStats({
        totalBills: completed.length,
        totalRevenue: completed.reduce((s, b) => s + b.totalAmount, 0),
        totalDiscount: completed.reduce((s, b) => s + (b.discount || 0), 0),
        activeCoupons: cr.data.coupons.filter(c => c.isActive).length
      })
    } catch {
      toast.error('Failed to load data')
    }
  }, [])

  /* ✅ FIX: wrap call in setTimeout */
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAll()
    }, 0)

    return () => clearTimeout(timer)
  }, [fetchAll])

  /* ================= ACTIONS ================= */

  const createCoupon = async () => {
    if (!couponForm.code || !couponForm.discountValue || !couponForm.expiryDate) {
      toast.error('Fill all fields')
      return
    }

    try {
      await api.post('/coupons', couponForm)
      toast.success('Coupon created!')
      setCouponForm({ code: '', discountValue: '', expiryDate: '' })
      fetchAll()
    } catch {
      toast.error('Error')
    }
  }

  const createCustomer = async () => {
    if (!custForm.name || custForm.phone.length !== 10) {
      toast.error('Enter valid details')
      return
    }

    try {
      await api.post('/customers', custForm)
      toast.success('Customer added!')
      setCustForm({ name: '', phone: '' })
      fetchAll()
    } catch {
      toast.error('Error')
    }
  }

  const assignCoupon = async () => {
    if (!assignForm.customerId || !assignForm.couponCode) {
      toast.error('Select values')
      return
    }

    try {
      await api.post(`/customers/${assignForm.customerId}/assign-coupon`, {
        couponCode: assignForm.couponCode
      })
      toast.success('Assigned!')
      fetchAll()
    } catch {
      toast.error('Error')
    }
  }

  /* ================= UI ================= */

  return (
    <div className="max-w-6xl mx-auto p-6">

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded ${
              tab === t ? 'bg-blue-600 text-white' : 'bg-gray-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Dashboard */}
      {tab === 'Dashboard' && (
        <div className="grid grid-cols-4 gap-4">
          <Stat label="Bills" val={stats.totalBills} />
          <Stat label="Revenue" val={`₹${fmt(stats.totalRevenue)}`} />
          <Stat label="Discount" val={`₹${fmt(stats.totalDiscount)}`} />
          <Stat label="Coupons" val={stats.activeCoupons} />
        </div>
      )}

      {/* Coupons */}
      {tab === 'Coupons' && (
        <Card title="Create Coupon">
          <Input
            placeholder="Code"
            value={couponForm.code}
            onChange={e =>
              setCouponForm({
                ...couponForm,
                code: e.target.value.toUpperCase()
              })
            }
          />

          <Input
            type="number"
            placeholder="Discount"
            value={couponForm.discountValue}
            onChange={e =>
              setCouponForm({
                ...couponForm,
                discountValue: e.target.value
              })
            }
          />

          <Input
            type="date"
            value={couponForm.expiryDate}
            onChange={e =>
              setCouponForm({
                ...couponForm,
                expiryDate: e.target.value
              })
            }
          />

          <button
            onClick={createCoupon}
            className="bg-blue-600 text-white px-4 py-2 rounded mt-2"
          >
            Create
          </button>
        </Card>
      )}

      {/* Customers */}
      {tab === 'Customers' && (
        <div className="grid grid-cols-2 gap-4">

          <Card title="Add Customer">
            <Input
              placeholder="Name"
              value={custForm.name}
              onChange={e =>
                setCustForm({ ...custForm, name: e.target.value })
              }
            />

            <Input
              placeholder="Phone"
              value={custForm.phone}
              onChange={e =>
                setCustForm({ ...custForm, phone: e.target.value })
              }
            />

            <button
              onClick={createCustomer}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Add
            </button>
          </Card>

          <Card title="Assign Coupon">
            <select
              className="border p-2 w-full"
              onChange={e =>
                setAssignForm({
                  ...assignForm,
                  customerId: e.target.value
                })
              }
            >
              <option value="">Customer</option>
              {customers.map(c => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              className="border p-2 w-full mt-2"
              onChange={e =>
                setAssignForm({
                  ...assignForm,
                  couponCode: e.target.value
                })
              }
            >
              <option value="">Coupon</option>
              {coupons.map(c => (
                <option key={c._id} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>

            <button
              onClick={assignCoupon}
              className="bg-green-600 text-white px-4 py-2 rounded mt-2"
            >
              Assign
            </button>
          </Card>

        </div>
      )}
    </div>
  )
}

/* Components */

const Card = ({ title, children }) => (
  <div className="bg-white p-4 rounded shadow">
    <h2 className="mb-2 font-semibold">{title}</h2>
    {children}
  </div>
)

const Input = (props) => (
  <input {...props} className="border p-2 w-full mb-2 rounded" />
)

const Stat = ({ label, val }) => (
  <div className="bg-white p-4 rounded shadow">
    <p className="text-sm text-gray-500">{label}</p>
    <h2 className="text-lg font-bold">{val}</h2>
  </div>
)