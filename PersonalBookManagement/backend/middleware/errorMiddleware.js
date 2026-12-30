const errorMiddleware = (error, request, response, next) => {
  let statusCode = error.statusCode || 500
  let message = error.message || 'Internal Server Error'

  if (error.name === 'CastError') {
    statusCode = 400
    message = 'Invalid ID format'
  } else if (error.name === 'ValidationError') {
    statusCode = 400
    message = error.message
  } else if (error.code === 11000) {
    statusCode = 409
    message = 'Duplicate value already exists'
  } else if (response.statusCode >= 400) {
    statusCode = response.statusCode
  }

  response.status(statusCode).json({message})
}

module.exports = errorMiddleware
