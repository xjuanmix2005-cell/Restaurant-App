//address of the backend
const API_URL = 'http://localhost:5000/api'

//save the token and the user in the browser, so the login stay after reloading
export function saveSession(token, user) {
  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(user))
}

//get the saved token
export function getToken() {
  return localStorage.getItem('token')
}

//get saved user
export function getUser() {
  const user = localStorage.getItem('user')
  if (user) {
    return JSON.parse(user)
  }
  return null
}

//logout
export function clearSession() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

//talk to the backend
export async function api(path, method, body) {
  const headers = { 'Content-Type': 'application/json' }

  //if the user is logged, send the token
  const token = getToken()
  if (token) {
    headers.Authorization = 'Bearer ' + token
  }

  const options = { method: method || 'GET', headers: headers }
  if (body) {
    options.body = JSON.stringify(body)
  }

  const response = await fetch(API_URL + path, options)
  const data = await response.json()

  //show an error
  if (response.ok === false) {
    throw new Error(data.message || 'Something went wrong')
  }
  return data
}