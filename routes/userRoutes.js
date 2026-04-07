const express = require('express');
const router = express.Router();

const User = require('../models/user'); // Proper naming
const { jwtAuthMiddleware, generateToken } = require('../jwt');


//  SIGNUP
router.post('/signup', async (req, res) => {
  try {
    const user = new User(req.body);
    const savedUser = await user.save();

    console.log('data saved');

    const token = generateToken(savedUser);

    res.status(200).json({
      message: 'User created successfully',
      token: token
    });

  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        error: "Aadhar already exists"
      });
    }

    console.log(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


//  LOGIN
router.post('/login', async (req, res) => {
  try {
    const { aadharCardNumber, password } = req.body;

    const user = await User.findOne({ aadharCardNumber });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user);

    res.json({ token });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


//  PROFILE
router.get('/profile', jwtAuthMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId);

    res.status(200).json(user);

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


//  UPDATE PASSWORD
router.put('/profile/password', jwtAuthMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(userId);

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ error: 'Wrong password' });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ message: 'Password updated' });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


module.exports = router;