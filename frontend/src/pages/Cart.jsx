import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../context/AppContext'

function Cart() {
  const { user, cart, orders, changeQuantity, removeFromCart, getCartTotal, placeOrder } = useContext(AppContext)
  const [orderType, setOrderType] = useState('pickup')
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  //called when the user clicks Confirm order
  async function handleConfirm() {
    //only logged users can place an order
    if (user === null) {
      setIsError(true)
      setMessage('Please log in to place an order.')
      return
    }

    try {
      const order = await placeOrder(orderType)
      setIsError(false)
      setMessage('Order #' + order.id.slice(-6) + ' confirmed! Type: ' + order.type)
    } catch (error) {
      //the message comes from the backend
      setIsError(true)
      setMessage(error.message)
    }
  }

  return (
    <div className="page">
      <h1>Your Cart</h1>

      {message !== '' && <p className={isError ? 'error' : 'success'}>{message}</p>}

      {user === null && (
        <p>
          You are not logged in. <Link to="/login">Login</Link> to place your order.
        </p>
      )}

      {cart.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <div>
          {cart.map((item) => (
            <div className="row" key={item.id}>
              <span>{item.name} - ${item.price.toFixed(2)}</span>
              <div>
                <button onClick={() => changeQuantity(item.id, -1)}>-</button>
                <span> {item.quantity} </span>
                <button onClick={() => changeQuantity(item.id, 1)}>+</button>
                <button onClick={() => removeFromCart(item.id)}>Remove</button>
              </div>
            </div>
          ))}

          <h3>Total: ${getCartTotal().toFixed(2)}</h3>

          <label>
            <input type="radio" checked={orderType === 'pickup'} onChange={() => setOrderType('pickup')} /> Pickup
          </label>
          <label>
            <input type="radio" checked={orderType === 'delivery'} onChange={() => setOrderType('delivery')} /> Delivery
          </label>
          <br />
          <button onClick={handleConfirm}>Confirm order</button>
        </div>
      )}

      {/* The orders only show if the user is logged in */}
      {user && (
        <div>
          <h2>My Orders</h2>
          {orders.length === 0 ? (
            <p>No orders yet.</p>
          ) : (
            orders.map((order) => (
              <div className="card" key={order.id}>
                <p>Order #{order.id.slice(-6)} ({order.type})</p>
                {order.items.map((item) => (
                  <p key={item._id}>{item.name} x{item.quantity}</p>
                ))}
                <p>Total: ${order.total.toFixed(2)}</p>
                <p>Status: {order.status}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default Cart