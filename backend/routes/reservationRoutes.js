const express = require('express')
const Reservation = require('../models/Reservation')
const { checkLogin, checkAdmin } = require('../middleware/auth')

const router = express.Router()

//checks the reservation data
async function checkReservation(data, ignoreId) {
  if (!data.date || !data.time || !data.guests || !data.tableNumber) {
    return 'Date, time, guests and table number are required'
  }
  if (Number(data.guests) < 1) {
    return 'Guests must be 1 or more'
  }

  //the date cannot be in the past 
  const today = new Date().toISOString().slice(0, 10)
  if (data.date < today) {
    return 'The date cannot be in the past'
  }

  //restaurant open time
  if (data.time < '10:00' || data.time > '22:00') {
    return 'The restaurant is open from 10:00 to 22:00'
  }

  //the same table cannot be booked twice at the same date and time
  const query = {
    date: data.date,
    time: data.time,
    tableNumber: data.tableNumber,
    status: { $ne: 'Cancelled' },
  }
  if (ignoreId) {
    query._id = { $ne: ignoreId }
  }
  const taken = await Reservation.findOne(query)
  if (taken) {
    return 'That table is already booked at that time'
  }

  return ''
}

//customer: create a reservation
router.post('/', checkLogin, async (req, res) => {
  try {
    const error = await checkReservation(req.body)
    if (error !== '') {
      return res.status(400).json({ message: error })
    }

    const reservation = new Reservation({
      user: req.user.id,
      date: req.body.date,
      time: req.body.time,
      guests: req.body.guests,
      tableNumber: req.body.tableNumber,
      type: req.body.type,
      notes: req.body.notes,
    })
    const saved = await reservation.save()
    res.status(201).json(saved)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

//customer: see only my reservations
router.get('/my', checkLogin, async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: req.user.id })
    res.json(reservations)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

//admin: see all reservations
router.get('/', checkLogin, checkAdmin, async (req, res) => {
  try {
    const reservations = await Reservation.find().populate('user', 'name email')
    res.json(reservations)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

//customer: update my reservation
router.put('/:id', checkLogin, async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' })
    }
    if (reservation.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'This is not your reservation' })
    }
    if (reservation.status === 'Cancelled') {
      return res.status(400).json({ message: 'A cancelled reservation cannot be changed' })
    }

    const error = await checkReservation(req.body, req.params.id)
    if (error !== '') {
      return res.status(400).json({ message: error })
    }

    reservation.date = req.body.date
    reservation.time = req.body.time
    reservation.guests = req.body.guests
    reservation.tableNumber = req.body.tableNumber
    reservation.type = req.body.type
    reservation.notes = req.body.notes
    const saved = await reservation.save()
    res.json(saved)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

//admin: approve or cancel a reservation
router.put('/:id/status', checkLogin, checkAdmin, async (req, res) => {
  try {
    const { status } = req.body
    const allowed = ['Pending', 'Approved', 'Cancelled']
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Status must be Pending, Approved or Cancelled' })
    }

    const reservation = await Reservation.findByIdAndUpdate(req.params.id, { status: status }, { new: true })
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' })
    }
    res.json(reservation)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

//cancel a reservation (the owner or an admin)
router.delete('/:id', checkLogin, async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' })
    }
    if (reservation.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'This is not your reservation' })
    }

    reservation.status = 'Cancelled'
    await reservation.save()
    res.json({ message: 'Reservation cancelled' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router