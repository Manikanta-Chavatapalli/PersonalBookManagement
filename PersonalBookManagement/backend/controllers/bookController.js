const Book = require('../models/Book')

const createBook = async (request, response) => {
  try {
    const {title, author, category, status} = request.body
    const newBook = new Book({
      title,
      author,
      category,
      status,
      userId: request.user.id,
    })
    const savedNewBook = await newBook.save()
    response.status(201).json(savedNewBook)
  } catch (error) {
    response.status(400).json({message: error.message})
  }
}

const getAllBooks = async (request, response) => {
  try {
    const allBooks = await Book.find({userId: request.user.id})
    response.status(200).json({
      count: allBooks.length,
      books: allBooks,
    })
  } catch (error) {
    response.status(400).json({message: error.message})
  }
}

const getOneBook = async (request, response) => {
  try {
    const getBook = await Book.findOne({
      _id: request.params.id,
      userId: request.user.id,
    })
    if (!getBook) {
      return response.status(404).json({message: 'Book not found'})
    }
    response.status(200).json(getBook)
  } catch (error) {
    response.status(400).json({message: error.message})
  }
}

const updateBook = async (request, response) => {
  try {
    const {title, author, category, status} = request.body
    const updateData = {}
    if (title !== undefined) updateData.title = title
    if (author !== undefined) updateData.author = author
    if (category !== undefined) updateData.category = category
    if (status !== undefined) updateData.status = status

    const updatedBook = await Book.findOneAndUpdate(
      {
        _id: request.params.id,
        userId: request.user.id,
      },
      updateData,
      {new: true, runValidators: true},
    )
    if (!updatedBook) {
      return response.status(404).json({message: 'Book not found'})
    }
    response.status(200).json(updatedBook)
  } catch (error) {
    response.status(400).json({message: error.message})
  }
}

const deleteBook = async (request, response) => {
  try {
    const deletedBook = await Book.findOneAndDelete({
      _id: request.params.id,
      userId: request.user.id,
    })
    if (!deletedBook) {
      return response.status(404).json({message: 'Book not found'})
    }
    response.status(200).json({
      message: 'Book deleted successfully',
    })
  } catch (error) {
    response.status(400).json({message: error.message})
  }
}

module.exports = {createBook, getAllBooks, getOneBook, updateBook, deleteBook}
