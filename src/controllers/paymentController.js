const Payment = require('../models/payment');
const { sendBulkPayments } = require('../services/paymentService');
const { isValidAddress } = require('../utils/validator');
const { multiTransferInChunks } = require('../services/multiTransferService');

// Multi-Transfer API
exports.multiTransfer = async (req, res) => {
  try {
    // Destructure the payments array from the request body
    const { payments } = req.body;

    // Validate that payments is an array and has at least one item
    if (!Array.isArray(payments) || payments.length === 0) {
      return res.status(400).json({ error: 'Payments array is required and must not be empty.' });
    }

    // Extract all paymentIds
    const paymentIds = payments.map((payment) => payment.paymentId);

    // Check for duplicate paymentIds in the database
    const existingPayments = await Payment.findAll({
      where: { paymentId: paymentIds },
    });

    if (existingPayments.length > 0) {
      const duplicateIds = existingPayments.map((payment) => payment.paymentId);
      return res.status(400).json({
        error: 'Duplicate paymentId(s) detected.',
        duplicates: duplicateIds,
      });
    }

    // Validate that all required fields exist for each payment
    for (const payment of payments) {
      if (!payment.paymentId || !payment.chain || !payment.token || !payment.wallet || !payment.amount) {
        return res.status(400).json({
          error: 'Each payment must have paymentId, chain, token, wallet, and amount.',
        });
      }
      if (!isValidAddress(payment.wallet)) {
        return res.status(400).json({ error: `Invalid wallet address: ${payment.wallet}` });
      }
    }

    // Group payments by chain and token for batch processing
    const groupedPayments = payments.reduce((acc, payment) => {
      const groupKey = `${payment.chain}-${payment.token}`;
      if (!acc[groupKey]) {
        acc[groupKey] = [];
      }
      acc[groupKey].push(payment);
      return acc;
    }, {});

    const allTxHashes = [];

    // Iterate over each group and perform batch transfers
    for (const [groupKey, groupPayments] of Object.entries(groupedPayments)) {
      const [chain, token] = groupKey.split('-');

      console.log(`Processing group: Chain = ${chain}, Token = ${token}, Payments Count = ${groupPayments.length}`);

      // Perform the batch transfer for the current group
      try {
        const txHashes = await multiTransferInChunks({ chain, token, payments: groupPayments });
        allTxHashes.push(...txHashes);
      } catch (groupError) {
        console.error(`Error processing group (${chain}-${token}):`, groupError.message);

        continue;
      }
    }

    return res.json({ status: 'success', txHashes: allTxHashes });
  } catch (error) {
    console.error("multiTransfer error:", error);
    return res.status(500).json({ error: error.message });
  }
};

// Bulk Payment API
exports.bulkPayment = async (req, res) => {
  try {
    const { payments } = req.body;

    if (!payments || !Array.isArray(payments)) {
      return res.status(400).json({ error: 'Invalid payments array.' });
    }

    // Extract all paymentIds
    const paymentIds = payments.map((payment) => payment.paymentId);

    // Check for duplicate paymentIds in the database
    const existingPayments = await Payment.findAll({
      where: { paymentId: paymentIds },
    });

    if (existingPayments.length > 0) {
      const duplicateIds = existingPayments.map((payment) => payment.paymentId);
      return res.status(400).json({
        error: 'Duplicate paymentId(s) detected.',
        duplicates: duplicateIds,
      });
    }

    // Basic validation for each payment
    for (const payment of payments) {
      if (!payment.paymentId || !payment.chain || !payment.token || !payment.wallet || !payment.amount) {
        return res.status(400).json({
          error: 'Each payment requires paymentId, chain, token, wallet, and amount.',
        });
      }
      if (!isValidAddress(payment.wallet)) {
        return res.status(400).json({ error: `Invalid wallet address: ${payment.wallet}` });
      }
    }

    // Process payments
    const results = await sendBulkPayments(payments);

    // Update the database with payment results
    const ops = results.map((r) => {
      return Payment.upsert({
        paymentId: r.paymentId,
        chain: r.chain,
        token: r.token,
        wallet: r.wallet,
        amount: r.amount,
        txHash: r.txHash || null,
        status: r.status,
        error: r.error || null,
        updatedAt: new Date(),
      });
    });
    await Promise.all(ops);

    return res.json({ results });
  } catch (error) {
    console.error('bulkPayment error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Get Payment Status API
exports.getPaymentStatus = async (req, res) => {
  try {
    const { paymentId } = req.params;
    const payment = await Payment.findOne({ where: { paymentId } });
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found.' });
    }
    return res.json(payment);
  } catch (error) {
    console.error('getPaymentStatus error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
