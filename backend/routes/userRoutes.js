const express = require('express')
const User = require('../models/User')
const { checkLogin, checkAdmin } = require('../middleware/auth')

const router = express.Router()

//a logged user sees only their own information
router.get('/me', checkLogin, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')
    res.json(user)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

//admin: see all users
router.get('/', checkLogin, checkAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password')
    res.json(users)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

//admin: update a user
router.put('/:id', checkLogin, checkAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password')
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    res.json(user)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

//admin: delete a user
router.delete('/:id', checkLogin, checkAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    res.json({ message: 'User deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router