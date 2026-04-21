const express = require('express');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const QRSession = require('../models/QRSession');
const { protect } = require('../middleware/authmiddleware');

const router = express.Router();

// CREATE QR
router.post('/generate', protect, async (req, res) => {
  try {
    const token = uuidv4();

    const session = await QRSession.create({
      token,
      ...req.body,
      status: 'pending'
    });

    const qr = await QRCode.toDataURL(JSON.stringify({
      token,
      approveUrl: `http://localhost:5173/approve/${token}`
    }));

    res.json({ success: true, qr, session });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET STATUS
router.get('/status/:token', protect, async (req, res) => {
  try {
    const session = await QRSession.findOne({ token: req.params.token });

    if (!session) {
      return res.status(404).json({ message: 'Not found' });
    }

    res.json({ success: true, status: session.status });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;