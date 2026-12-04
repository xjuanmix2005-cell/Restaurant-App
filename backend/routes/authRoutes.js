const express = require('express')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const router = express.Router()

//register a new customer
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' })
    }

    const exists = await User.findOne({ email: email })
    if (exists) {
      return res.status(400).json({ message: 'That email is already registered' })
    }

    const user = new User({ name: name, email: email, password: password })
    await user.save()
    res.status(201).json({ message: 'User created' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

//login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await User.findOne({ email: email })
    if (!user || user.password !== password) {
      return res.status(400).json({ message: 'Wrong email or password' })
    }

    //the token keep the user logged in
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    )

    res.json({
      token: token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router