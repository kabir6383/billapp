const mongoose = require('mongoose');

const billItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
  },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
});

const billSchema = new mongoose.Schema({
  invoiceNumber: {
    type: String,
    unique: true,
  },
  customerName: {
    type: String,
    default: 'Walk-in Customer',
    trim: true,
  },
  customerPhone: {
    type: String,
    // WhatsApp phone option (commented off)
    default: 'N/A',
    trim: true,
  },
  items: [billItemSchema],
  grandTotal: {
    type: Number,
    required: true,
    min: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Auto-generate invoice number before saving
billSchema.pre('save', async function () {
  if (!this.invoiceNumber) {
    const count = await mongoose.model('Bill').countDocuments();
    this.invoiceNumber = `#INV-${1001 + count}`;
  }
});

module.exports = mongoose.model('Bill', billSchema);
