// File: backend/hedera.js
require('dotenv').config();
const {
  Client,
  PrivateKey,
  TopicMessageSubmitTransaction,
  AccountId,
  TopicId,
  TokenMintTransaction,
  TransferTransaction,
  Hbar,
} = require('@hashgraph/sdk');

// --- Helper function to configure the Hedera client ---
function getClient() {
  const operatorId = AccountId.fromString(process.env.HEDERA_OPERATOR_ID);
  const operatorKey = PrivateKey.fromStringECDSA(process.env.HEDERA_OPERATOR_KEY);

  if (!operatorId || !operatorKey) {
    throw new Error('HEDERA_OPERATOR_ID and HEDERA_OPERATOR_KEY must be set in the .env file.');
  }

  const client = Client.forTestnet().setOperator(operatorId, operatorKey);
  return client;
}

// --- HCS Functionality ---
async function submitEventToHCS(serviceLog) {
  const client = getClient();
  const topicId = TopicId.fromString(process.env.HEDERA_TOPIC_ID);
  
  const message = JSON.stringify({
    serviceLogId: serviceLog.id,
    userId: serviceLog.userId,
    serviceType: serviceLog.serviceType,
    timestamp: serviceLog.timestamp,
  });

  const transaction = new TopicMessageSubmitTransaction({
    topicId: topicId,
    message: message,
  });

  const txResponse = await transaction.execute(client);
  const receipt = await txResponse.getReceipt(client);

  return {
    status: receipt.status.toString(),
    txId: txResponse.transactionId.toString(),
  };
}

// --- HTS Functionality (NFTs) ---
async function mintNftProof(serviceLog) {
  const client = getClient();
  const tokenId = process.env.HEDERA_NFT_ID;
  const supplyKeyString = process.env.HEDERA_NFT_SUPPLY_KEY;

  console.log('--- Minting with variables: ---');
  console.log('NFT Token ID:', tokenId);
  console.log('NFT Supply Key:', supplyKeyString);
  console.log('-------------------------------');
  
  if (!tokenId || !supplyKeyString) {
      throw new Error('HEDERA_NFT_ID and HEDERA_NFT_SUPPLY_KEY must be set in the .env file.');
  }
  
  const supplyKey = PrivateKey.fromStringECDSA(supplyKeyString);

  const metadata = Buffer.from(serviceLog.id);

  const mintTx = new TokenMintTransaction()
    .setTokenId(tokenId)
    .setMetadata([metadata])
    .freezeWith(client);

  const signTx = await mintTx.sign(supplyKey);
  const txResponse = await signTx.execute(client);
  const receipt = await txResponse.getReceipt(client);
  
  const serialNumber = receipt.serials[0].low;

  return {
    status: receipt.status.toString(),
    tokenId: tokenId,
    serialNumber: serialNumber,
  };
}

// --- HTS Functionality (Payments) ---
// --- THIS IS THE FIX ---
// The function was defined to accept (providerId, amount), but it was
// being called from the route with (funderId, providerId, amount).
// This caused the 'amount' variable inside this function to actually be
// the 'providerId' string, leading to the decimal error.
// We are correcting the function signature to match how it's being called.
async function processPayment(funderId, providerId, amount) {
    const client = getClient();

    // The Hedera SDK requires tinybars (the smallest unit) to be an integer
    // to avoid floating-point errors. We convert the HBAR amount to tinybars.
    // 1 HBAR = 100,000,000 tinybars.
    const tinybars = Math.round(amount * 100_000_000);

    const transaction = new TransferTransaction()
        // Use the explicitly passed funderId and providerId.
        .addHbarTransfer(funderId, Hbar.fromTinybars(-tinybars))
        .addHbarTransfer(providerId, Hbar.fromTinybars(tinybars))
        .freezeWith(client);
    
    const txResponse = await transaction.execute(client);
    const receipt = await txResponse.getReceipt(client);

    return {
        status: receipt.status.toString(),
        txId: txResponse.transactionId.toString(),
    };
}


module.exports = { submitEventToHCS, mintNftProof, processPayment };

