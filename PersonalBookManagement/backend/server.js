const express = require('express')
const mongoose = require('mongoose')
const dotenv = require('dotenv')
const cors = require('cors')
const authRoutes = require('./routes/authRoutes')
const bookRoutes = require('./routes/bookRoutes')
const adminRoutes = require('./routes/adminRoutes')
const errorMiddleware = require('./middleware/errorMiddleware')

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/books', bookRoutes)
app.use('/api/admin', adminRoutes)

app.use(errorMiddleware)

const PORT = process.env.PORT || 3000

const startServer = async () => {
  try {
    if (!process.env.MONGODB_URL) {
      throw new Error('MONGODB_URL is not defined in .env')
    }
    await mongoose.connect(process.env.MONGODB_URL)
    console.log('DB Connected Successfully')
    app.listen(PORT, () => {
      console.log(`Server is running at port number ${PORT}`)
    })
  } catch (error) {
    console.log('Error:', error.message)
    process.exit(1)
  }
}

startServer()

module.exports = app
