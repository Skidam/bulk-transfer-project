const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticate } = require('../utils/authenticate');

// Bulk Payment
router.post('/bulk', authenticate, paymentController.bulkPayment);

// Payment Status
router.get('/:paymentId/status', authenticate, paymentController.getPaymentStatus);

router.post('/multi-transfer', authenticate, paymentController.multiTransfer);


module.exports = router;
