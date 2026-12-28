import mongoose from 'mongoose'

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI

  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not defined')
  }

  const connection = await mongoose.connect(mongoUri)

  console.log(
    `MongoDB connected: ${connection.connection.host}/${connection.connection.name}`,
  )

  return connection
}

export default connectDB
