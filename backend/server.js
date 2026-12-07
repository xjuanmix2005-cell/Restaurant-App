const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
require('dotenv').config()

const menuRoutes = require('./routes/menuRoutes')
const authRoutes = require('./routes/authRoutes')
const userRoutes = require('./routes/userRoutes')
const orderRoutes = require('./routes/orderRoutes')
const reservationRoutes = require('./routes/reservationRoutes')

const app = express()

//middleware
app.use(cors())
app.use(express.json())

//routes
app.use('/api/menu', menuRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/reservations', reservationRoutes)

//test route
app.get('/', (req, res) => {
  res.send('Restaurant API is running')
})

//connect to mongodb and then start the server
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')

    const PORT = process.env.PORT || 5000
    app.listen(PORT, () => {
      console.log('Server running on port ' + PORT)
    })
  } catch (error) {
    console.log('Could not connect to MongoDB')
    console.log(error.message)
  }
}

startServer()