// File: backend/create-nft-collection.js
// This script creates a new Hedera NFT collection with an ECDSA supply key.
require('dotenv').config();
const {
  Client,
  PrivateKey, // Import PrivateKey
  TokenCreateTransaction,
  TokenType,
  TokenSupplyType,
  AccountId,
} = require('@hashgraph/sdk');

async function main() {
  const operatorId = AccountId.fromString(process.env.HEDERA_OPERATOR_ID);
  const operatorKey = PrivateKey.fromStringECDSA(process.env.HEDERA_OPERATOR_KEY);

  if (!operatorId || !operatorKey) {
    throw new Error('HEDERA_OPERATOR_ID and HEDERA_OPERATOR_KEY must be set in the .env file.');
  }

  const client = Client.forTestnet().setOperator(operatorId, operatorKey);

  console.log('Creating a new NFT Collection with an ECDSA Supply Key...');

  // --- THIS IS THE FIX ---
  // 1. Generate a new ECDSA private key for the supply key
  const supplyKey = PrivateKey.generateECDSA();

  // 2. Create the NFT collection
  const transaction = new TokenCreateTransaction()
    .setTokenName("Impact Proof")
    .setTokenSymbol("IMPACT")
    .setTokenType(TokenType.NonFungibleUnique)
    .setDecimals(0)
    .setInitialSupply(0)
    .setTreasuryAccountId(operatorId)
    .setSupplyType(TokenSupplyType.Infinite)
    .setSupplyKey(supplyKey.publicKey); // Use the public key here

  const txResponse = await transaction.execute(client);
  const receipt = await txResponse.getReceipt(client);
  const newTokenId = receipt.tokenId;

  console.log('---------------------------------------------------');
  console.log('✅ Success! New NFT Collection Created.');
  console.log(`Token ID: ${newTokenId}`);
  // Log the private key in its raw string format for the .env file
  console.log(`Supply Private Key: ${supplyKey.toStringRaw()}`); 
  console.log('---------------------------------------------------');
  console.log('ACTION REQUIRED:');
  console.log('Copy the Token ID and Supply Key above and add them to your .env file as:');
  console.log(`HEDERA_NFT_ID=${newTokenId}`);
  console.log(`HEDERA_NFT_SUPPLY_KEY=${supplyKey.toStringRaw()}`);
  console.log('---------------------------------------------------');
}

main().catch((error) => {
  console.error('Error creating new NFT collection:', error);
  process.exit(1);
});

