const mongoose = require('mongoose')

//how a reservation is saved in the database
//events (birthday, corporate) are a type of reservation
const reservationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  guests: { type: Number, required: true, min: 1 },
  tableNumber: { type: Number, required: true, min: 1, max: 10 },
  type: { type: String, enum: ['Table', 'Birthday party', 'Corporate event'], default: 'Table' },
  notes: { type: String, default: '' },
  status: { type: String, enum: ['Pending', 'Approved', 'Cancelled'], default: 'Pending' },
})

module.exports = mongoose.model('Reservation', reservationSchema)