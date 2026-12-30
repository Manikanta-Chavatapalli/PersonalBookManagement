const mongoose = require('mongoose')

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URL) {
      throw new Error('MONGODB_URL is not defined in .env')
    }
    await mongoose.connect(process.env.MONGODB_URL)
    console.log('DB Connected Successfully')
  } catch (error) {
    console.log('MongoDB connection error:', error.message)
    throw error
  }
}

module.exports = connectDB
