// File: backend/routes/users.js
const express = require('express');

const prisma = require('../lib/prisma');
const router = express.Router();

// POST /users -> Create a new user
router.post('/', async (req, res) => {
  const { name, email, role } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Missing required fields: name and email.' });
  }

  try {
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        role: role || 'CITIZEN', // Default to CITIZEN if not provided
      },
    });
    res.status(201).json(newUser);
  } catch (error) {
    // P2002 is Prisma's unique constraint violation code (for the email field)
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'A user with this email already exists.' });
    }
    console.error("Failed to create user:", error);
    res.status(500).json({ error: 'Failed to create user.', details: error.message });
  }
});

router.get('/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany(); 
    res.status(200).json(users);
  } catch (error) {
    console.error("Failed to fetch users:", error);
    res.status(500).json({ error: 'Failed to fetch users.', details: error.message });
  }
});

// POST /users/login -> User login
router.post('/login', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Missing required field: email.' });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (user) {
      res.status(200).json(user);
    } else {
      res.status(404).json({ error: 'User not found.' });
    }
  } catch (error) {
    console.error("Login failed:", error);
    res.status(500).json({ error: 'Failed to login.', details: error.message });
  }
});

module.exports = router;
