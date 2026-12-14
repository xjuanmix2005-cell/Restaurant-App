import { useState, useContext } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AppContext } from '../context/AppContext'

function Login() {
  const { login } = useContext(AppContext)
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  //called when the form is submitted
  async function handleSubmit(e) {
    e.preventDefault()

    if (email === '' || password === '') {
      setMessage('Please fill email and password.')
      return
    }

    try {
      await login(email, password)
      navigate('/') //go to the home page
    } catch (error) {
      //the message comes from the backend
      setMessage(error.message)
    }
  }

  return (
    <div className="page">
      <h1>Login</h1>

      <form className="auth-form" onSubmit={handleSubmit}>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">Login</button>
      </form>

      {message !== '' && <p className="error">{message}</p>}

      <p>
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  )
}

export default Login