const express = require('express')
const cors = require('cors')

const app = express()

//middleware: lets react talk to the backend and read json
app.use(cors())
app.use(express.json())

//test route
app.get('/', (req, res) => {
  res.send('Restaurant API is running')
})

//start the server
const PORT = 5000
app.listen(PORT, () => {
  console.log('Server running on port ' + PORT)
})