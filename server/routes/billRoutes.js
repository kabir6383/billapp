const express = require('express');
const router = express.Router();
const Bill = require('../models/Bill');
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/bills
// @desc    Create a new bill / complete a sale
// @access  Public (cashier can use this)
router.post('/', async (req, res) => {
  const { customerName, customerPhone, items } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ message: 'At least one item is required in the cart.' });
  }

  try {
    // Calculate grand total server-side for integrity
    const grandTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const bill = await Bill.create({
      customerName: (customerName && customerName.trim()) || 'Walk-in Customer',
      customerPhone: (customerPhone && customerPhone.trim()) || 'N/A', // WhatsApp sending commented off
      items,
      grandTotal: parseFloat(grandTotal.toFixed(2)),
    });

    // Optionally decrement product quantity after sale
    for (const item of items) {
      if (item.productId) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { quantity: -item.quantity },
        });
      }
    }

    res.status(201).json(bill);
  } catch (error) {
    console.error('Create bill error:', error.message);
    res.status(500).json({ message: 'Server error creating bill.' });
  }
});

// @route   GET /api/bills
// @desc    Get all bills (Admin only)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let query = Bill.find({}).sort({ createdAt: -1 });
    if (req.query.all !== 'true' && req.query.export !== 'true') {
      query = query.limit(Number(req.query.limit) || 200);
    }
    const bills = await query;
    res.json(bills);
  } catch (error) {
    console.error('Fetch bills error:', error.message);
    res.status(500).json({ message: 'Server error fetching bills.' });
  }
});

const XLSX = require('xlsx');

// @route   GET /api/bills/export/excel
// @desc    Export all bills to Excel spreadsheet
// @access  Private
router.get('/export/excel', protect, async (req, res) => {
  try {
    const bills = await Bill.find({}).sort({ createdAt: -1 });
    if (!bills || bills.length === 0) {
      return res.status(404).json({ message: 'No sales records found to export.' });
    }

    let totalSalesAmount = 0;
    let totalItemsSold = 0;
    const productSalesMap = {};
    const detailedRows = [];
    let serialNo = 1;

    bills.forEach((bill) => {
      const formattedDate = bill.createdAt
        ? new Date(bill.createdAt).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short',
          })
        : 'N/A';

      const billTotal = Number(bill.grandTotal || 0);
      totalSalesAmount += billTotal;

      if (Array.isArray(bill.items) && bill.items.length > 0) {
        bill.items.forEach((item, itemIdx) => {
          const itemPrice = Number(item.price || 0);
          const itemQty = Number(item.quantity || 0);
          const itemTotal = itemPrice * itemQty;
          totalItemsSold += itemQty;

          if (!productSalesMap[item.name]) {
            productSalesMap[item.name] = { qty: 0, revenue: 0, price: itemPrice };
          }
          productSalesMap[item.name].qty += itemQty;
          productSalesMap[item.name].revenue += itemTotal;

          detailedRows.push({
            'S.No': serialNo++,
            'Date & Time': formattedDate,
            'Invoice No': bill.invoiceNumber || 'N/A',
            'Customer Name': bill.customerName || 'Walk-in Customer',
            'Product Name': item.name || 'Unknown Item',
            'Price (₹)': itemPrice,
            'Quantity Sold': itemQty,
            'Item Total (₹)': itemTotal,
            'Bill Total (₹)': itemIdx === 0 ? billTotal : '',
          });
        });
      } else {
        detailedRows.push({
          'S.No': serialNo++,
          'Date & Time': formattedDate,
          'Invoice No': bill.invoiceNumber || 'N/A',
          'Customer Name': bill.customerName || 'Walk-in Customer',
          'Product Name': 'General Sale',
          'Price (₹)': billTotal,
          'Quantity Sold': 1,
          'Item Total (₹)': billTotal,
          'Bill Total (₹)': billTotal,
        });
        totalItemsSold += 1;
      }
    });

    detailedRows.push({});
    detailedRows.push({
      'S.No': '',
      'Date & Time': '',
      'Invoice No': '',
      'Customer Name': '--- FINAL SALES SUMMARY ---',
      'Product Name': '',
      'Price (₹)': '',
      'Quantity Sold': '',
      'Item Total (₹)': '',
      'Bill Total (₹)': '',
    });
    detailedRows.push({
      'S.No': '',
      'Date & Time': '',
      'Invoice No': 'TOTAL INVOICES',
      'Customer Name': bills.length,
      'Product Name': '',
      'Price (₹)': '',
      'Quantity Sold': '',
      'Item Total (₹)': '',
      'Bill Total (₹)': '',
    });
    detailedRows.push({
      'S.No': '',
      'Date & Time': '',
      'Invoice No': 'TOTAL ITEMS SOLD',
      'Customer Name': totalItemsSold,
      'Product Name': '',
      'Price (₹)': '',
      'Quantity Sold': '',
      'Item Total (₹)': '',
      'Bill Total (₹)': '',
    });
    detailedRows.push({
      'S.No': '',
      'Date & Time': '',
      'Invoice No': 'FINAL TOTAL SALES AMOUNT',
      'Customer Name': `₹${totalSalesAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      'Product Name': '',
      'Price (₹)': '',
      'Quantity Sold': '',
      'Item Total (₹)': '',
      'Bill Total (₹)': totalSalesAmount,
    });

    const productSummaryRows = Object.entries(productSalesMap).map(([pName, pData], idx) => ({
      'S.No': idx + 1,
      'Product Name': pName,
      'Last Unit Price (₹)': pData.price,
      'Total Quantity Sold': pData.qty,
      'Total Sales Amount (₹)': pData.revenue,
      '% of Total Sales': totalSalesAmount > 0
        ? `${((pData.revenue / totalSalesAmount) * 100).toFixed(1)}%`
        : '0%',
    }));

    productSummaryRows.push({});
    productSummaryRows.push({
      'S.No': '',
      'Product Name': 'FINAL TOTAL SALE AMOUNT',
      'Last Unit Price (₹)': '',
      'Total Quantity Sold': totalItemsSold,
      'Total Sales Amount (₹)': totalSalesAmount,
      '% of Total Sales': '100%',
    });

    const wb = XLSX.utils.book_new();

    const wsDetailed = XLSX.utils.json_to_sheet(detailedRows);
    wsDetailed['!cols'] = [
      { wch: 6 },
      { wch: 22 },
      { wch: 15 },
      { wch: 24 },
      { wch: 28 },
      { wch: 14 },
      { wch: 14 },
      { wch: 16 },
      { wch: 18 },
    ];

    const wsProductSummary = XLSX.utils.json_to_sheet(productSummaryRows);
    wsProductSummary['!cols'] = [
      { wch: 6 },
      { wch: 28 },
      { wch: 18 },
      { wch: 20 },
      { wch: 22 },
      { wch: 16 },
    ];

    XLSX.utils.book_append_sheet(wb, wsDetailed, 'Sales History');
    XLSX.utils.book_append_sheet(wb, wsProductSummary, 'Product-wise Sales');

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    const dateStr = new Date().toISOString().slice(0, 10);
    const fileName = `Sales_Report_BillWave_${dateStr}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`);
    res.setHeader('Content-Length', buffer.length);
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.end(buffer);
  } catch (error) {
    console.error('Export excel error:', error.message);
    res.status(500).json({ message: 'Server error generating sales report.' });
  }
});

// @route   DELETE /api/bills/reset/all
// @desc    Reset all sales and bills history (Admin only)
// @access  Private
router.delete('/reset/all', protect, async (req, res) => {
  try {
    const result = await Bill.deleteMany({});
    res.json({ message: 'Sales history and bills reset successfully.', deletedCount: result.deletedCount });
  } catch (error) {
    console.error('Reset bills error:', error.message);
    res.status(500).json({ message: 'Server error resetting sales history.' });
  }
});

// @desc    Get a single bill by ID (Admin only)
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) return res.status(404).json({ message: 'Bill not found.' });
    res.json(bill);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching bill.' });
  }
});

module.exports = router;
