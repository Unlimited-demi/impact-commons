console.log('--- Loading backend/routes/payments.js ---');
console.log('--- Loading backend/routes/payments.js ---');
// File: backend/routes/payments.js
const express = require('express');

const { processPayment } = require('../hedera');
const prisma = require('../lib/prisma');
const router = express.Router();

// POST /payments -> record a payment and process the transfer
router.post('/', async (req, res) => {
  // providerId is the account receiving the funds
  const { userId, providerId, amount, currency, serviceLogId } = req.body;

  if (!userId || !providerId || !amount || !currency || !serviceLogId) {
    return res.status(400).json({ error: 'Missing required fields: userId, providerId, amount, currency, serviceLogId.' });
  }
  
  try {
    // For this demo, the operator/funder account makes the payment.
    const funderId = process.env.HEDERA_OPERATOR_ID;

    // 1. Process the actual payment on Hedera
    const hederaResponse = await processPayment(funderId, providerId, amount);

    if (hederaResponse.status !== 'SUCCESS') {
      return res.status(500).json({ error: 'Hedera payment failed.', details: hederaResponse });
    }
    
    // 2. Save the payment record and update the service log in a transaction
    const [payment, updatedServiceLog] = await prisma.$transaction([
      prisma.payment.create({
        data: {
          userId, // The citizen/user benefiting from the service
          amount: parseFloat(amount),
          currency,
          txHash: hederaResponse.txId,
          serviceLogId,
        },
      }),
      prisma.serviceLog.update({
        where: { id: serviceLogId },
        data: { paymentStatus: 'PAID' },
      }),
    ]);

    res.status(201).json({
      message: 'Payment processed and recorded successfully',
      payment,
      updatedServiceLog,
      hederaStatus: hederaResponse.status,
    });
  } catch (error) {
    console.error("Payment processing failed:", error);
    res.status(500).json({ error: 'Failed to process payment.', details: error.message });
  }
});


module.exports = router;

