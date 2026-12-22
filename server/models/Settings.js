const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
    default: 'payment_qr',
  },
  qrCodeImage: {
    type: String,
    default: '',
  },
  upiId: {
    type: String,
    default: '',
  },
  shopName: {
    type: String,
    default: 'Store Payment',
  },
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
