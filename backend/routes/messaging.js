const express = require('express');
const nodemailer = require('nodemailer');
const prisma = require('../lib/prisma');
const router = express.Router();

// POST /messaging/send-proof -> Send NFT proof to user's email
router.post('/send-proof', async (req, res) => {
  const { serviceLogId } = req.body;

  if (!serviceLogId) {
    return res.status(400).json({ error: 'serviceLogId is required.' });
  }

  try {
    const serviceLog = await prisma.serviceLog.findUnique({
      where: { id: serviceLogId },
      include: { user: true, nftProof: true },
    });

    if (!serviceLog) {
      return res.status(404).json({ error: 'Service log not found.' });
    }

    if (!serviceLog.nftProof) {
      return res.status(400).json({ error: 'NFT has not been minted for this service log.' });
    }

        let transporter;
        if (process.env.MAILTRAP_USER) {
          // Use Mailtrap credentials from .env file
          transporter = nodemailer.createTransport({
            host: process.env.MAILTRAP_HOST,
            port: parseInt(process.env.MAILTRAP_PORT, 10),
            auth: {
              user: process.env.MAILTRAP_USER,
              pass: process.env.MAILTRAP_PASS,
            },
          });
        } else if (process.env.ETHEREAL_USER) {
          // Use existing Ethereal credentials from .env file
          transporter = nodemailer.createTransport({
            host: process.env.ETHEREAL_HOST,
            port: parseInt(process.env.ETHEREAL_PORT, 10),
            secure: process.env.ETHEREAL_SECURE === 'true',
            auth: {
              user: process.env.ETHEREAL_USER,
              pass: process.env.ETHEREAL_PASS,
            },
          });
        } else {
          // Generate new test account on Ethereal
          const testAccount = await nodemailer.createTestAccount();
          transporter = nodemailer.createTransport({
            host: testAccount.smtp.host,
            port: testAccount.smtp.port,
            secure: testAccount.smtp.secure,
            auth: {
              user: testAccount.user,
              pass: testAccount.pass,
            },
          });
          console.log("No Mailtrap or Ethereal credentials found in .env, created a temporary Ethereal account. Preview URL:", nodemailer.getTestMessageUrl(testAccount));
        }
    
        const metadataResponse = await fetch(`http://localhost:3000/metadata/${serviceLogId}`);
        const metadata = await metadataResponse.json();
    
        // Send mail with defined transport object
        let info = await transporter.sendMail({
          from: '"Impact Commons" <noreply@impact-commons.com>',
          to: serviceLog.user.email,
          subject: `Your Impact Proof for ${serviceLog.serviceType}`,
          html: `
            <h1>Here is your Impact Proof</h1>
            <p>Thank you for your participation in the Impact Commons network.</p>
            <p><b>Service:</b> ${serviceLog.serviceType}</p>
            <p><b>Date:</b> ${new Date(serviceLog.timestamp).toLocaleString()}</p>
            <img src="${metadata.image}" alt="Impact Proof NFT" width="300" />
            <p><b>Token ID:</b> ${serviceLog.nftProof.tokenId}</p>
          `,
        });
    
        console.log('Message sent: %s', info.messageId);
        const previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) {
            console.log('Preview URL: %s', previewUrl);
        }
    
        res.status(200).json({ message: 'Proof sent successfully.', previewUrl: previewUrl });
  } catch (error) {
    console.error("Failed to send proof:", error);
    res.status(500).json({ error: 'Failed to send proof.', details: error.message });
  }
});

module.exports = router;
