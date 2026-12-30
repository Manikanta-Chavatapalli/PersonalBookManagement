const express = require('express')
const router = express.Router()
const {getAllUsers} = require('../controllers/adminController')
const authMiddleware = require('../middleware/authMiddleware')
const authorizeRole = require('../middleware/authorizeRole')

router.get('/users', authMiddleware, authorizeRole('admin'), getAllUsers)

module.exports = router
