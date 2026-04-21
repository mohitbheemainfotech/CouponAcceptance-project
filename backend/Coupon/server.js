const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], // ✅ PATCH bhi add karo
  credentials: true
}));

app.use(express.json());

// ✅ SAARE ROUTES ADD KARO
app.use('/api/auth',      require('./routes/authRoutes'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use('/api/coupons',   require('./routes/couponRoutes'));
app.use('/api/bills',     require('./routes/billRoutes'));
app.use('/api/qr',        require('./routes/qrRoutes'));

app.get('/', (req, res) => res.json({ message: 'API running' }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: err.message });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(5000, () => console.log('Server running on port 5000'));
  })
  .catch(err => console.log(err));