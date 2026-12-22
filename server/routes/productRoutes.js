const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');

// @route   GET /api/products
// @desc    Get all products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error('Fetch products error:', error.message);
    res.status(500).json({ message: 'Server error fetching products.' });
  }
});

// @route   POST /api/products
// @desc    Add a new product
// @access  Private (Admin)
router.post('/', protect, async (req, res) => {
  const { name, price, quantity } = req.body;

  if (!name || price === undefined || quantity === undefined) {
    return res.status(400).json({ message: 'Name, price, and quantity are required.' });
  }

  if (isNaN(price) || price < 0) {
    return res.status(400).json({ message: 'Price must be a non-negative number.' });
  }

  if (isNaN(quantity) || quantity < 0) {
    return res.status(400).json({ message: 'Quantity must be a non-negative number.' });
  }

  try {
    const product = await Product.create({ name: name.trim(), price, quantity });
    res.status(201).json(product);
  } catch (error) {
    console.error('Create product error:', error.message);
    res.status(500).json({ message: 'Server error creating product.' });
  }
});

// @route   PUT /api/products/:id
// @desc    Update a product
// @access  Private (Admin)
router.put('/:id', protect, async (req, res) => {
  const { name, price, quantity } = req.body;

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    product.name = name?.trim() || product.name;
    product.price = price !== undefined ? price : product.price;
    product.quantity = quantity !== undefined ? quantity : product.quantity;

    const updated = await product.save();
    res.json(updated);
  } catch (error) {
    console.error('Update product error:', error.message);
    res.status(500).json({ message: 'Server error updating product.' });
  }
});

// @route   POST /api/products/reset/quantities
// @desc    Reset all product stock quantities to 0 (Admin only)
// @access  Private
router.post('/reset/quantities', protect, async (req, res) => {
  try {
    const result = await Product.updateMany({}, { $set: { quantity: 0 } });
    res.json({ message: 'All product quantities reset to 0.', modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error('Reset product quantities error:', error.message);
    res.status(500).json({ message: 'Server error resetting product quantities.' });
  }
});

// @route   DELETE /api/products/reset/all
// @desc    Delete all products (Admin only)
// @access  Private
router.delete('/reset/all', protect, async (req, res) => {
  try {
    const result = await Product.deleteMany({});
    res.json({ message: 'All products removed successfully.', deletedCount: result.deletedCount });
  } catch (error) {
    console.error('Reset all products error:', error.message);
    res.status(500).json({ message: 'Server error removing all products.' });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete a product
// @access  Private (Admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json({ message: 'Product removed successfully.', id: req.params.id });
  } catch (error) {
    console.error('Delete product error:', error.message);
    res.status(500).json({ message: 'Server error deleting product.' });
  }
});

module.exports = router;
