const jwt = require('jsonwebtoken')

const authenticateToken = async (request, response, next) => {
  try {
    const headers = request.headers.authorization
    if (!headers || !headers.startsWith('Bearer ')) {
      return response
        .status(401)
        .json({message: 'Access Denied: No Token Provided'})
    }

    const jwtToken = headers.split(' ')[1]
    if (!jwtToken) {
      return response
        .status(401)
        .json({message: 'Access Denied: No Token Provided'})
    }

    jwt.verify(jwtToken, process.env.JWT_SECRET, (error, payload) => {
      if (error) {
        return response.status(401).json({message: 'Invalid Token'})
      }
      request.user = payload
      next()
    })
  } catch (error) {
    response.status(400).json({message: error.message})
  }
}

module.exports = authenticateToken
