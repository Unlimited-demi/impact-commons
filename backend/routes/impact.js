// File: backend/routes/impact.js
const express = require('express');


const prisma = require('../lib/prisma');
const router = express.Router();

// GET /impact/:userId -> fetch a user’s verified events, proofs, and payments.
router.get('/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    // We fetch the user and all related data in one query.
    const userImpact = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        serviceLogs: {
          include: {
            nftProof: true, // Include the linked NFT proof for each service log
          },
          orderBy: {
            timestamp: 'desc', // Show most recent services first
          },
        },
        payments: {
          orderBy: {
            createdAt: 'desc', // Show most recent payments first
          },
        },
      },
    });

    if (!userImpact) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json(userImpact);
  } catch (error) {
    console.error("Failed to fetch impact data:", error);
    res.status(500).json({ error: 'Failed to fetch impact data.' });
  }
});

module.exports = router;

