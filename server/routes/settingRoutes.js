const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');
const { protect } = require('../middleware/authMiddleware');

// @route   GET /api/settings/qr
// @desc    Get the payment QR code image & details
// @access  Public (Cashier & POS can access)
router.get('/qr', async (req, res) => {
  try {
    let settings = await Settings.findOne({ key: 'payment_qr' });
    if (!settings) {
      settings = await Settings.create({ key: 'payment_qr', qrCodeImage: '', shopName: 'Shop Payment' });
    }
    res.json(settings);
  } catch (err) {
    console.error('Fetch QR settings error:', err.message);
    res.status(500).json({ message: 'Server error retrieving QR code.' });
  }
});

// @route   POST /api/settings/qr
// @desc    Update or upload payment QR code image
// @access  Private (Admin only)
router.post('/qr', protect, async (req, res) => {
  const { qrCodeImage, upiId, shopName } = req.body;

  if (!qrCodeImage && qrCodeImage !== '') {
    return res.status(400).json({ message: 'QR Code image data is required.' });
  }

  try {
    const settings = await Settings.findOneAndUpdate(
      { key: 'payment_qr' },
      {
        $set: {
          qrCodeImage,
          ...(upiId !== undefined && { upiId: upiId.trim() }),
          ...(shopName !== undefined && { shopName: shopName.trim() }),
        },
      },
      { new: true, upsert: true }
    );

    res.json({ message: 'Payment QR code updated successfully!', settings });
  } catch (err) {
    console.error('Update QR settings error:', err.message);
    res.status(500).json({ message: 'Server error saving QR code.' });
  }
});

module.exports = router;
