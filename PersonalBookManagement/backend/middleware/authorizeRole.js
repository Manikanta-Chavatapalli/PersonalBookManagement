const authorizeRole = (allowedRole) => {
  return (request, response, next) => {
    if (!request.user || !request.user.role) {
      return response.status(403).json({message: 'Access Denied: No Role Found'})
    }

    if (request.user.role !== allowedRole) {
      return response.status(403).json({message: 'Access Denied: Insufficient Permissions'})
    }

    next()
  }
}

module.exports = authorizeRole
