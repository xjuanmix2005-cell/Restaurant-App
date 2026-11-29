const mongoose = require('mongoose')

//how a dish is saved in the database
const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true, enum: ['Starters', 'Mains', 'Desserts', 'Beverages'] },
  description: { type: String, default: '' },
  ingredients: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  dietary: { type: String, default: 'none' },
  available: { type: Boolean, default: true },
})

module.exports = mongoose.model('MenuItem', menuItemSchema)