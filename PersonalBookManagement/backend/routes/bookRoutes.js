const express = require('express')
const router = express.Router()
const {
  createBook,
  getAllBooks,
  getOneBook,
  updateBook,
  deleteBook,
} = require('../controllers/bookController')
const authMiddleware = require('../middleware/authMiddleware')

router.post('/', authMiddleware, createBook)
router.get('/', authMiddleware, getAllBooks)
router.get('/:id', authMiddleware, getOneBook)
router.put('/:id', authMiddleware, updateBook)
router.delete('/:id', authMiddleware, deleteBook)

module.exports = router
