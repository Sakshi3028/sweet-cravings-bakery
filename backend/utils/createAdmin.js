import dotenv from 'dotenv'
import mongoose from 'mongoose'
import connectDB from '../config/db.js'
import User from '../models/User.js'

dotenv.config()

const PHONE_REGEX = /^[+]?[0-9\s\-()]{7,20}$/

const createAdmin = async () => {
  const name = process.env.ADMIN_NAME?.trim()
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const phone = process.env.ADMIN_PHONE?.trim()
  const password = process.env.ADMIN_PASSWORD

  if (!name || !email || !phone || !password) {
    throw new Error(
      'Missing required environment variables. Set ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, and ADMIN_PASSWORD before running this script.',
    )
  }

  if (name.length < 2 || name.length > 80) {
    throw new Error('ADMIN_NAME must be between 2 and 80 characters.')
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('ADMIN_EMAIL must be a valid email address.')
  }

  if (!PHONE_REGEX.test(phone)) {
    throw new Error('ADMIN_PHONE must be a valid phone number.')
  }

  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters and include a letter and a number.')
  }

  await connectDB()

  const existing = await User.findOne({ email })
  if (existing) {
    console.log(`Account already exists for ${email} (role: ${existing.role}). No changes made.`)
    return
  }

  const admin = await User.create({
    name,
    email,
    phone,
    password,
    role: 'ADMIN',
    isActive: true,
  })

  console.log(`ADMIN account created successfully for ${admin.email} (id: ${admin._id}).`)
}

createAdmin()
  .catch((error) => {
    console.error(`Admin setup failed: ${error.message}`)
    process.exitCode = 1
  })
  .finally(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect()
    }
  })
