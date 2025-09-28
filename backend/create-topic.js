// This is a utility script to be run once to create a new HCS topic.
require('dotenv').config();
const {
  Client,
  PrivateKey,
  TopicCreateTransaction,
  AccountId,
} = require('@hashgraph/sdk');

async function main() {
  // 1. --- Configure the Client ---
  // Ensure the account ID and private key from the .env file are correct
  const operatorId = AccountId.fromString(process.env.HEDERA_OPERATOR_ID);
  
  // Your Hedera Portal account uses an ECDSA key.
  // We must use fromStringECDSA() to correctly parse it.
  const operatorKey = PrivateKey.fromStringECDSA(process.env.HEDERA_OPERATOR_KEY);

  if (!operatorId || !operatorKey) {
    throw new Error(
      'HEDERA_OPERATOR_ID and HEDERA_OPERATOR_KEY must be set in the .env file.'
    );
  }

  const client = Client.forTestnet().setOperator(operatorId, operatorKey);

  console.log('Creating a new HCS topic...');

  // 2. --- Create the Topic ---
  const transaction = new TopicCreateTransaction();
  const txResponse = await transaction.execute(client);
  const receipt = await txResponse.getReceipt(client);
  
  // 3. --- Get the new Topic ID ---
  const newTopicId = receipt.topicId;

  console.log('---------------------------------------------------');
  console.log('✅ Success! New HCS Topic Created.');
  console.log(`Topic ID: ${newTopicId}`);
  console.log('---------------------------------------------------');
  console.log('ACTION REQUIRED:');
  console.log('Copy the Topic ID above and add it to your .env file as:');
  console.log(`HEDERA_TOPIC_ID=${newTopicId}`);
  console.log('---------------------------------------------------');
}

main().catch((error) => {
  console.error('Error creating new topic:', error.message);
  process.exit(1);
});

