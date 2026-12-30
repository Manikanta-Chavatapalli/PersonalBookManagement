const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const registerUser = async (request, response) => {
  try {
    const {name, email, password, role} = request.body

    if (!name || !email || !password) {
      return response.status(400).json({message: 'Please provide name, email and password'})
    }

    let userRole = 'user'
    if (role !== undefined) {
      if (role !== 'user' && role !== 'admin') {
        return response.status(400).json({message: 'Invalid role'})
      }

      if (role === 'admin') {
        const envAdminSecret = process.env.ADMIN_REGISTRATION_SECRET
        const headerAdminSecret = request.headers['x-admin-registration-secret']

        if (!envAdminSecret) {
          return response.status(500).json({message: 'Admin registration is not configured'})
        }

        if (!headerAdminSecret || headerAdminSecret !== envAdminSecret) {
          return response.status(403).json({message: 'Invalid or missing admin registration secret'})
        }

        userRole = 'admin'
      }
    }

    const normalizedEmail = email.toLowerCase().trim()
    const existingUser = await User.findOne({email: normalizedEmail})
    if (existingUser) {
      return response.status(409).json({message: 'Email is already registered'})
    }

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const newUser = new User({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: userRole,
    })
    const savedUser = await newUser.save()

    response.status(201).json({
      message: 'User registered successfully',
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        role: savedUser.role,
        createdAt: savedUser.createdAt,
      },
    })
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({message: 'Email is already registered'})
    }
    response.status(400).json({message: error.message})
  }
}

const loginUser = async (request, response) => {
  try {
    const {email, password} = request.body

    if (!email || !password) {
      return response.status(400).json({message: 'Please provide email and password'})
    }

    const normalizedEmail = email.toLowerCase().trim()
    const user = await User.findOne({email: normalizedEmail})
    if (!user) {
      return response.status(401).json({message: 'Invalid email or password'})
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password)
    if (!isPasswordMatch) {
      return response.status(401).json({message: 'Invalid email or password'})
    }

    const userRole = user.role || 'user'

    const token = jwt.sign(
      {id: user._id, role: userRole},
      process.env.JWT_SECRET,
      {expiresIn: '7d'},
    )

    response.status(200).json({
      message: 'Login successful',
      token,
      role: userRole,
    })
  } catch (error) {
    response.status(500).json({message: error.message})
  }
}

const getProfile = async (request, response) => {
  try {
    const user = await User.findById(request.user.id).select('-password')
    if (!user) {
      return response.status(404).json({message: 'User not found'})
    }

    response.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || 'user',
        createdAt: user.createdAt,
      },
    })
  } catch (error) {
    response.status(400).json({message: error.message})
  }
}

module.exports = {registerUser, loginUser, getProfile}
