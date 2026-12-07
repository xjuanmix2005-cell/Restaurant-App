const express = require('express')
const Order = require('../models/Order')
const MenuItem = require('../models/MenuItem')
const { checkLogin, checkAdmin } = require('../middleware/auth')

const router = express.Router()

//checks every dish of the list and builds the items of the order
async function buildItems(list) {
  const items = []
  for (let i = 0; i < list.length; i++) {
    const quantity = Number(list[i].quantity)
    if (!quantity || quantity < 1) {
      throw new Error('Quantity must be 1 or more')
    }

    const dish = await MenuItem.findById(list[i].menuItem)
    if (!dish) {
      throw new Error('Dish not found')
    }
    if (dish.available === false) {
      throw new Error(dish.name + ' is not available')
    }

    items.push({ menuItem: dish._id, name: dish.name, price: dish.price, quantity: quantity })
  }
  return items
}

//adds up the price of all the items
function getTotal(items) {
  let total = 0
  for (let i = 0; i < items.length; i++) {
    total = total + items[i].price * items[i].quantity
  }
  return total
}

//customer: create an order
router.post('/', checkLogin, async (req, res) => {
  try {
    const { items, type } = req.body

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'The order needs at least one dish' })
    }
    if (type !== 'pickup' && type !== 'delivery') {
      return res.status(400).json({ message: 'Type must be pickup or delivery' })
    }

    const orderItems = await buildItems(items)
    const order = new Order({
      user: req.user.id,
      items: orderItems,
      total: getTotal(orderItems),
      type: type,
    })
    const savedOrder = await order.save()
    res.status(201).json(savedOrder)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

//customer: see only my orders
router.get('/my', checkLogin, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
    res.json(orders)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

//admin: see all orders
router.get('/', checkLogin, checkAdmin, async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'name email')
    res.json(orders)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

//see one order (the owner or an admin)
router.get('/:id', checkLogin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'This is not your order' })
    }
    res.json(order)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

//customer: change the dishes or quantities (only while it is Pending)
router.put('/:id', checkLogin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }
    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'This is not your order' })
    }
    if (order.status !== 'Pending') {
      return res.status(400).json({ message: 'Only pending orders can be changed' })
    }

    const { items } = req.body
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'The order needs at least one dish' })
    }

    const orderItems = await buildItems(items)
    order.items = orderItems
    order.total = getTotal(orderItems)
    const savedOrder = await order.save()
    res.json(savedOrder)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

//admin: change the status of an order
router.put('/:id/status', checkLogin, checkAdmin, async (req, res) => {
  try {
    const { status } = req.body
    const allowed = ['Pending', 'Preparing', 'Ready', 'Delivered']
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Status must be Pending, Preparing, Ready or Delivered' })
    }

    const order = await Order.findByIdAndUpdate(req.params.id, { status: status }, { new: true })
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }
    res.json(order)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

module.exports = router