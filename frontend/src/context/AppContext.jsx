import { createContext, useState, useEffect } from 'react'
import { api, saveSession, clearSession, getUser } from '../api'

//the context lets all pages share the same data
export const AppContext = createContext()

export function AppProvider({ children }) {
  //state - the data we share between pages
  const [menu, setMenu] = useState([])
  const [cart, setCart] = useState([])
  const [orders, setOrders] = useState([])
  const [reservations, setReservations] = useState([])

  //the logged user 
  const [user, setUser] = useState(getUser())

  //the role comes from the logged user customer, admin or guest
  let role = 'guest'
  if (user) {
    role = user.role
  }

  //Login

  //log in with the backend and save the token
  async function login(email, password) {
    const data = await api('/auth/login', 'POST', { email: email, password: password })
    saveSession(data.token, data.user)
    setUser(data.user)
  }

  //create a new account
  async function register(name, email, password) {
    await api('/auth/register', 'POST', { name: name, email: email, password: password })
  }

  //log out: remove the token and clean the data of that user
  function logout() {
    clearSession()
    setUser(null)
    setCart([])
    setOrders([])
    setReservations([])
  }

  //Menu from the backend

  //load the menu from the database when the app starts
  useEffect(() => {
    loadMenu()
  }, [])

  async function loadMenu() {
    try {
      const data = await api('/menu')
      const list = []
      for (let i = 0; i < data.length; i++) {
        //the database uses _id, our pages use id
        list.push({ ...data[i], id: data[i]._id })
      }
      setMenu(list)
    } catch (error) {
      console.log(error.message)
    }
  }

  //Cart

  //add a dish to the cart
  function addToCart(dish) {
    let found = false
    const newCart = []
    for (let i = 0; i < cart.length; i++) {
      if (cart[i].id === dish.id) {
        //the dish is already in the cart, so add 1 to the quantity
        found = true
        newCart.push({ ...cart[i], quantity: cart[i].quantity + 1 })
      } else {
        newCart.push(cart[i])
      }
    }
    //if it was not in the cart, add it with quantity 1
    if (found === false) {
      newCart.push({ ...dish, quantity: 1 })
    }
    setCart(newCart)
  }

  //change the quantity of a dish
  function changeQuantity(id, amount) {
    const newCart = []
    for (let i = 0; i < cart.length; i++) {
      if (cart[i].id === id) {
        const newQuantity = cart[i].quantity + amount
        //only keep the dish if the quantity is more than 0
        if (newQuantity > 0) {
          newCart.push({ ...cart[i], quantity: newQuantity })
        }
      } else {
        newCart.push(cart[i])
      }
    }
    setCart(newCart)
  }

  //remove a dish from the cart
  function removeFromCart(id) {
    setCart(cart.filter((item) => item.id !== id))
  }

  //add up the price of everything in the cart
  function getCartTotal() {
    let total = 0
    for (let i = 0; i < cart.length; i++) {
      total = total + cart[i].price * cart[i].quantity
    }
    return total
  }

  //count how many items are in the cart
  function getCartCount() {
    let count = 0
    for (let i = 0; i < cart.length; i++) {
      count = count + cart[i].quantity
    }
    return count
  }

  //Orders

  //create an order with what is in the cart, then empty the cart
  function placeOrder(type) {
    const newOrder = {
      id: orders.length + 1,
      items: cart,
      total: getCartTotal(),
      type: type,
      status: 'Pending',
    }
    setOrders([...orders, newOrder])
    setCart([])
    return newOrder
  }

  //change the status of an order
  function updateOrderStatus(id, status) {
    const newOrders = []
    for (let i = 0; i < orders.length; i++) {
      if (orders[i].id === id) {
        // ... copies the order, then we change only the status
        newOrders.push({ ...orders[i], status: status })
      } else {
        newOrders.push(orders[i])
      }
    }
    setOrders(newOrders)
  }

  //Menu

  //create a new dish
  async function addMenuItem(dish) {
    await api('/menu', 'POST', dish)
    await loadMenu()
  }

  //update a dish
  async function updateMenuItem(id, newDish) {
    await api('/menu/' + id, 'PUT', newDish)
    await loadMenu()
  }

  //delete a dish
  async function deleteMenuItem(id) {
    await api('/menu/' + id, 'DELETE')
    await loadMenu()
  }

  //switch a dish between available and not available
  async function toggleAvailability(id) {
    //find the dish to know its current availability
    let dish = null
    for (let i = 0; i < menu.length; i++) {
      if (menu[i].id === id) {
        dish = menu[i]
      }
    }
    await api('/menu/' + id, 'PUT', { available: !dish.available })
    await loadMenu()
  }

  //Reservations

  //save a new reservation
  function addReservation(reservation) {
    reservation.id = reservations.length + 1
    reservation.status = 'Pending'
    setReservations([...reservations, reservation])
  }

  //change the status of a reservation Approved or Cancelled
  function updateReservationStatus(id, status) {
    const newReservations = []
    for (let i = 0; i < reservations.length; i++) {
      if (reservations[i].id === id) {
        newReservations.push({ ...reservations[i], status: status })
      } else {
        newReservations.push(reservations[i])
      }
    }
    setReservations(newReservations)
  }

  //everything inside value can be used by the other components
  return (
    <AppContext.Provider
      value={{
        user, role, login, register, logout,
        menu, cart, orders, reservations,
        addToCart, changeQuantity, removeFromCart, getCartTotal, getCartCount,
        placeOrder, updateOrderStatus,
        addMenuItem, updateMenuItem, deleteMenuItem, toggleAvailability,
        addReservation, updateReservationStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}