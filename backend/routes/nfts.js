// File: backend/routes/nfts.js
const express = require('express');
const { mintNftProof } = require('../hedera');
const prisma = require('../lib/prisma');
const router = express.Router();

// POST /nfts/mint -> Mint an NFT for a specific service log
router.post('/mint', async (req, res) => {
  const { serviceLogId } = req.body;

  if (!serviceLogId) {
    return res.status(400).json({ error: 'serviceLogId is required.' });
  }

  try {
    const serviceLog = await prisma.serviceLog.findUnique({
      where: { id: serviceLogId },
    });

    if (!serviceLog) {
      return res.status(404).json({ error: 'Service log not found.' });
    }
    if (serviceLog.nftProof) {
        return res.status(400).json({ error: 'An NFT has already been minted for this service log.' });
    }

    // 1. Mint the NFT on Hedera
    const hederaResponse = await mintNftProof(serviceLog);

    // --- FIX: Construct the unique token ID ---
    const uniqueTokenId = `${hederaResponse.tokenId}-${hederaResponse.serialNumber}`;

    // --- IMPORTANT CHANGE ---
    // For the demo, we still point to localhost so you can test it.
    // In a real deployment, you would change this to your live server's URL.
    // For example: `https://impact-commons.vercel.app/metadata/...`
    const metadataUri = `http://localhost:3000/metadata/${serviceLog.id}`;
    
    // 2. Save the NFT proof to our database
    const nftProof = await prisma.nFTProof.create({
      data: {
        serviceLogId: serviceLog.id,
        userId: serviceLog.userId, // Link the NFT proof to the user
        tokenId: uniqueTokenId, // <-- SAVE THE UNIQUE TOKEN ID
        // The metadataUri points to our own API, which serves the standardized JSON
        metadataUri: metadataUri,
      },
    });

    res.status(201).json({
      message: 'NFT proof minted and recorded successfully',
      nftProof,
      hederaStatus: hederaResponse.status,
    });
  } catch (error) {
    console.error("NFT minting failed:", error);
    res.status(500).json({ error: 'Failed to mint NFT.', details: error.message });
  }
});

module.exports = router;

