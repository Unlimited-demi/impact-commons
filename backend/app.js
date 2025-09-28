// File: backend/app.js
// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const prisma = require('./lib/prisma'); // Use the shared Prisma client

// Import routers
const usersRouter = require('./routes/users');
const eventsRouter = require('./routes/events');
const paymentsRouter = require('./routes/payments');
console.log("Loaded payments router:", paymentsRouter.stack);
console.log("Loaded payments router:", paymentsRouter.stack);
const nftsRouter = require('./routes/nfts');
const impactRouter = require('./routes/impact');
const metadataRouter = require('./routes/metadata'); // <-- IMPORT NEW ROUTER
const messagingRouter = require('./routes/messaging');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Basic route to check if the server is running
app.get('/', (req, res) => {
  res.send('Impact Commons API is running!');
});

// --- API Routes ---
app.use('/users', usersRouter);
app.use('/events', eventsRouter);
app.use('/payments', paymentsRouter);
app.use('/nfts', nftsRouter);
app.use('/impact', impactRouter);
app.use('/metadata', metadataRouter); // <-- USE NEW ROUTER
app.use('/messaging', messagingRouter);

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

// Graceful shutdown to ensure Prisma disconnects properly
process.on('SIGINT', async () => {
    await prisma.$disconnect();
    process.exit(0);
});

