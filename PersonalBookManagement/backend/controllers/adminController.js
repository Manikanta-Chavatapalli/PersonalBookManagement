const User = require('../models/User')

const getAllUsers = async (request, response) => {
  try {
    const allUsers = await User.find().select('-password')
    const users = allUsers.map((user) => ({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role || 'user',
      createdAt: user.createdAt,
    }))

    response.status(200).json({
      count: users.length,
      users,
    })
  } catch (error) {
    response.status(400).json({message: error.message})
  }
}

module.exports = {getAllUsers}
