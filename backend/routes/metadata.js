// File: backend/routes/metadata.js
const express = require('express');
const prisma = require('../lib/prisma');
const router = express.Router();

// GET /metadata/:serviceLogId ->
// This endpoint now returns a JSON file that conforms to the Hedera NFT Metadata Standard (HIP-412).
// This allows wallets and explorers like HashScan to display the NFT's image and properties.
router.get('/:serviceLogId', async (req, res) => {
  const { serviceLogId } = req.params;

  try {
    const serviceLog = await prisma.serviceLog.findUnique({
      where: { id: serviceLogId },
      include: { user: true },
    });

    if (!serviceLog) {
      return res.status(404).json({ error: 'Service log not found.' });
    }

    // --- Dynamic Image and Data Generation ---
    const randomUserResponse = await fetch('https://randomuser.me/api/');
    const randomUserData = await randomUserResponse.json();
    const randomUser = randomUserData.results[0];
    const imageUrl = randomUser.picture.large;

    const serviceName = serviceLog.serviceType.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());

    // --- HIP-412 Metadata Structure ---
    const metadata = {
      name: `Impact Proof for ${serviceLog.user.name}`,
      creator: "Impact Commons",
      description: `A verifiable proof for a ${serviceName} service delivered to ${serviceLog.user.name} on the Impact Commons network.`,
      image: imageUrl,
      type: "image/jpeg", // randomuser.me provides jpeg images
      attributes: [
        {
          trait_type: "Service Type",
          value: serviceLog.serviceType,
        },
        {
          trait_type: "Description",
          value: serviceLog.description,
        },
        {
          trait_type: "Timestamp",
          value: new Date(serviceLog.timestamp).toUTCString(),
        },
        {
          trait_type: "Beneficiary User ID",
          value: serviceLog.userId,
        },
        {
            trait_type: "Beneficiary Name",
            value: serviceLog.user.name,
        }
      ],
    };

    res.status(200).json(metadata);

  } catch (error) {
    console.error("Failed to fetch metadata:", error);
    res.status(500).json({ error: 'Failed to fetch metadata.' });
  }
});

module.exports = router;