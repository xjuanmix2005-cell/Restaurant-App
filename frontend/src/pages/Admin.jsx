import { useState, useContext } from 'react'
import { AppContext } from '../context/AppContext'

function Admin() {
  const {
    role, menu, addMenuItem, updateMenuItem, deleteMenuItem, toggleAvailability,
    orders, updateOrderStatus, reservations, updateReservationStatus,
  } = useContext(AppContext)

  //one state for each field of the dish form
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Mains')
  const [description, setDescription] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [price, setPrice] = useState('')
  const [dietary, setDietary] = useState('none')

  //editingId is null when we are adding, or the dish id when we are editing
  const [editingId, setEditingId] = useState(null)

  //message to show if the backend answers with an error or with ok
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  //only admins can see this page
  if (role !== 'admin') {
    return (
      <div className="page">
        <h1>Admin</h1>
        <p>Only admins can see this page. Please log in as an admin.</p>
      </div>
    )
  }

  //empty the form
  function clearForm() {
    setName('')
    setCategory('Mains')
    setDescription('')
    setIngredients('')
    setPrice('')
    setDietary('none')
    setEditingId(null)
  }

  //add a new dish or save the changes of an existing one
  async function handleSubmit(e) {
    e.preventDefault()

    //check name and price
    if (name === '' || price === '' || Number(price) <= 0) {
      setIsError(true)
      setMessage('Name and a valid price are required')
      return
    }

    const dish = {
      name: name,
      category: category,
      description: description,
      ingredients: ingredients,
      price: Number(price),
      dietary: dietary,
    }

    try {
      if (editingId === null) {
        await addMenuItem(dish)
        setMessage('Dish added')
      } else {
        await updateMenuItem(editingId, dish)
        setMessage('Dish updated')
      }
      setIsError(false)
      clearForm()
    } catch (error) {
      //the message comes from the backend
      setIsError(true)
      setMessage(error.message)
    }
  }

  //put the dish data inside the form so it can be edited
  function startEdit(item) {
    setEditingId(item.id)
    setName(item.name)
    setCategory(item.category)
    setDescription(item.description)
    setIngredients(item.ingredients)
    setPrice(item.price)
    setDietary(item.dietary)
    setMessage('')
  }

  //delete a dish after asking
  async function handleDelete(id) {
    if (window.confirm('Delete this dish?') === false) {
      return
    }
    try {
      await deleteMenuItem(id)
      setIsError(false)
      setMessage('Dish deleted')
    } catch (error) {
      setIsError(true)
      setMessage(error.message)
    }
  }

  //change if a dish is available or not
  async function handleToggle(id) {
    try {
      await toggleAvailability(id)
      setIsError(false)
      setMessage('Availability changed')
    } catch (error) {
      setIsError(true)
      setMessage(error.message)
    }
  }

  //change the status of an order
  async function handleOrderStatus(id, status) {
    try {
      await updateOrderStatus(id, status)
      setIsError(false)
      setMessage('Order status changed')
    } catch (error) {
      setIsError(true)
      setMessage(error.message)
    }
  }

  //approve or cancel a reservation
  async function handleReservationStatus(id, status) {
    try {
      await updateReservationStatus(id, status)
      setIsError(false)
      setMessage('Reservation ' + status)
    } catch (error) {
      setIsError(true)
      setMessage(error.message)
    }
  }

  return (
    <div className="page">
      <h1>Admin Dashboard</h1>

      <h2>{editingId === null ? 'Add menu item' : 'Edit menu item'}</h2>
      <form onSubmit={handleSubmit}>
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>Starters</option>
          <option>Mains</option>
          <option>Desserts</option>
          <option>Beverages</option>
        </select>
        <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
        <input placeholder="Ingredients" value={ingredients} onChange={(e) => setIngredients(e.target.value)} />
        <input type="number" step="0.01" placeholder="Price" value={price} onChange={(e) => setPrice(e.target.value)} />
        <select value={dietary} onChange={(e) => setDietary(e.target.value)}>
          <option value="none">No diet tag</option>
          <option value="vegetarian">Vegetarian</option>
          <option value="gluten-free">Gluten-free</option>
        </select>
        <button type="submit">{editingId === null ? 'Add item' : 'Save changes'}</button>
      </form>

      {message !== '' && <p className={isError ? 'error' : 'success'}>{message}</p>}

      <h2>Menu items</h2>
      {menu.map((item) => (
        <div className="row" key={item.id}>
          <span>
            {item.name} (${item.price.toFixed(2)}) - {item.available ? 'Available' : 'Not available'}
          </span>
          <div>
            <button onClick={() => handleToggle(item.id)}>Change availability</button>
            <button onClick={() => startEdit(item)}>Edit</button>
            <button onClick={() => handleDelete(item.id)}>Delete</button>
          </div>
        </div>
      ))}

      <h2>Orders</h2>
      {orders.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        orders.map((order) => (
          <div className="row" key={order.id}>
            <span>
              Order #{order.id.slice(-6)} - {order.user && order.user.name} - ${order.total.toFixed(2)} ({order.type})
            </span>
            <select value={order.status} onChange={(e) => handleOrderStatus(order.id, e.target.value)}>
              <option>Pending</option>
              <option>Preparing</option>
              <option>Ready</option>
              <option>Delivered</option>
            </select>
          </div>
        ))
      )}

      <h2>Reservations</h2>
      {reservations.length === 0 ? (
        <p>No reservations yet.</p>
      ) : (
        reservations.map((r) => (
          <div className="row" key={r.id}>
            <span>
              {r.type} - {r.user && r.user.name} - Table {r.tableNumber} - {r.date} {r.time} - {r.status}
            </span>
            <div>
              <button onClick={() => handleReservationStatus(r.id, 'Approved')}>Approve</button>
              <button onClick={() => handleReservationStatus(r.id, 'Cancelled')}>Cancel</button>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

export default Admin