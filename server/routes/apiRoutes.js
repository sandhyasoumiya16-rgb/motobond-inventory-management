const express = require('express');
const router = express.Router();
const inventoryCtrl = require('../controllers/inventoryController');
const adminCtrl = require('../controllers/adminController');
const enquiryCtrl = require('../controllers/enquiryController');

// Public Enquiry
router.post('/enquiries', enquiryCtrl.submitEnquiry);

// Inventory & Employee Portal Routes
router.get('/inventory/products', inventoryCtrl.getInventorySummary);
router.get('/inventory/products/:productId/rolls', inventoryCtrl.getProductRolls);
router.post('/inventory/receipts', inventoryCtrl.addStockReceipt);
router.post('/inventory/cut', inventoryCtrl.cutRollLength);
router.post('/inventory/rolls/:rollId/damage', inventoryCtrl.markRollDamaged);
router.get('/inventory/transactions', inventoryCtrl.getTransactions);

// Admin Portal Routes
router.get('/admin/dashboard', adminCtrl.getDashboardStats);
router.post('/admin/products', adminCtrl.createProduct);
router.put('/admin/products/:id', adminCtrl.updateProduct);
router.patch('/admin/products/:id/toggle-active', adminCtrl.toggleProductStatus);
router.get('/admin/vendors', adminCtrl.getVendors);
router.post('/admin/vendors', adminCtrl.createVendor);
router.get('/admin/vendors/:vendorId/history', adminCtrl.getVendorHistory);

module.exports = router;
