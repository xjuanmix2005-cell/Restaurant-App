const jwt = require('jsonwebtoken')

//checks that the user sent a valid token
function checkLogin(req, res, next) {
  const header = req.headers.authorization
  if (!header) {
    return res.status(401).json({ message: 'You need to log in' })
  }

  const token = header.split(' ')[1]
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' })
  }
}

//check that the user is an admin or no
function checkAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Only admins can do this' })
  }
  next()
}

module.exports = { checkLogin, checkAdmin }