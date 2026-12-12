import mongoose from 'mongoose'

// True when a database address is set in the .env file
export const isDbConfigured = () => Boolean(process.env.MONGODB_URI)

// Connects to MongoDB. If it fails, it tries again every 10 seconds,
// and the website keeps working in the meantime (emails still go out)
export const connectDB = async () => {
  if (!isDbConfigured()) {
    console.warn('MONGODB_URI is not set: patient numbers are turned off')
    return
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
    })
    console.log('MongoDB connected')
  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
    setTimeout(connectDB, 10000)
  }
}