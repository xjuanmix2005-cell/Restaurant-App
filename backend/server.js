const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
require('dotenv').config()

const app = express()

//middleware: lets react talk to the backend and read json
app.use(cors())
app.use(express.json())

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