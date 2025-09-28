console.log('--- Loading backend/routes/events.js ---');
// File: backend/routes/events.js
const express = require('express');
const prisma = require('../lib/prisma'); // Use the shared Prisma client
const { submitEventToHCS } = require('../hedera');

const router = express.Router();

// POST /events -> Log a new service event
router.post('/', async (req, res) => {
  const { userId, serviceType, description } = req.body;

  if (!userId || !serviceType) {
    return res.status(400).json({ error: 'Missing required fields: userId and serviceType.' });
  }

  try {
    // 1. Save the event to our local database
    const newServiceLog = await prisma.serviceLog.create({
      data: {
        userId,
        serviceType,
        description: description || null,
      },
    });

    // 2. Submit a corresponding message to Hedera Consensus Service
    const hederaResponse = await submitEventToHCS(newServiceLog);

    res.status(201).json({
      message: 'Service event logged successfully',
      serviceLog: newServiceLog,
      hederaStatus: hederaResponse.status,
      hederaTxId: hederaResponse.txId,
    });
  } catch (error) {
    console.error("Failed to log service event:", error);
    res.status(500).json({ error: 'Failed to log service event.', details: error.message });
  }
});


module.exports = router;

