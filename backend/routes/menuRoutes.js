const express = require('express')
const MenuItem = require('../models/MenuItem')

const router = express.Router()

//get all dishes
router.get('/', async (req, res) => {
  try {
    const items = await MenuItem.find()
    res.json(items)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

//get one dish
router.get('/:id', async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id)
    if (!item) {
      return res.status(404).json({ message: 'Dish not found' })
    }
    res.json(item)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

//create a dish
router.post('/', async (req, res) => {
  try {
    const item = new MenuItem(req.body)
    const savedItem = await item.save()
    res.status(201).json(savedItem)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

//update a dish
router.put('/:id', async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
    if (!item) {
      return res.status(404).json({ message: 'Dish not found' })
    }
    res.json(item)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

//delete a dish
router.delete('/:id', async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id)
    if (!item) {
      return res.status(404).json({ message: 'Dish not found' })
    }
    res.json({ message: 'Dish deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router