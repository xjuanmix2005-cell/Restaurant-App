import { Link } from 'react-router-dom'
import { useContext } from 'react'
import { AppContext } from '../context/AppContext'

function Navbar() {
  const { user, role, logout, getCartCount } = useContext(AppContext)

  return (
    <nav className="navbar">
      <h2>Restaurant App</h2>
      <div className="links">
        <Link to="/">Home</Link>
        <Link to="/menu">Menu</Link>
        <Link to="/cart">Cart ({getCartCount()})</Link>
        <Link to="/reservations">Reservations</Link>
        <Link to="/chat">AI Chat</Link>
        {/* Only show the Admin link if the logged user is an admin */}
        {role === 'admin' && <Link to="/admin">Admin</Link>}
      </div>

      {/* If there is a logged user show the name and Logout, if not show Login and Register */}
      {user ? (
        <div className="links">
          <span>Hi, {user.name}</span>
          <button onClick={logout}>Logout</button>
        </div>
      ) : (
        <div className="links">
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
      )}
    </nav>
  )
}

export default Navbar