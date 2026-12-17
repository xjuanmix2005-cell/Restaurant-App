import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AppContext } from '../context/AppContext'

function Reservations() {
  const { user, reservations, addReservation, cancelReservation } = useContext(AppContext)

  //one state for each field of the form
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [guests, setGuests] = useState(2)
  const [tableNumber, setTableNumber] = useState(1)
  const [type, setType] = useState('Table')
  const [notes, setNotes] = useState('')

  //message to show if the backend answers with an error or with ok
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  //list of tables from 1 to 10
  const tables = []
  for (let i = 1; i <= 10; i++) {
    tables.push(i)
  }

  //called when the form is submitted
  async function handleSubmit(e) {
    e.preventDefault() //stops the page from reloading

    //only logged users can book
    if (user === null) {
      setIsError(true)
      setMessage('Please log in to book a table.')
      return
    }

    //check that the required fields are filled
    if (date === '' || time === '') {
      setIsError(true)
      setMessage('Please fill date and time.')
      return
    }

    const reservation = {
      date: date,
      time: time,
      guests: Number(guests),
      tableNumber: Number(tableNumber),
      type: type,
      notes: notes,
    }

    try {
      await addReservation(reservation)
      setIsError(false)
      setMessage('Reservation sent! It stays pending until the admin approves it.')

      //clear the form
      setDate('')
      setTime('')
      setGuests(2)
      setTableNumber(1)
      setType('Table')
      setNotes('')
    } catch (error) {
      //the message comes from the backend (table taken, past date, closed hours...)
      setIsError(true)
      setMessage(error.message)
    }
  }

  //cancel one of my reservations
  async function handleCancel(id) {
    try {
      await cancelReservation(id)
      setIsError(false)
      setMessage('Reservation cancelled')
    } catch (error) {
      setIsError(true)
      setMessage(error.message)
    }
  }

  return (
    <div className="page">
      <h1>Reservations</h1>

      {user === null && (
        <p>
          You are not logged in. <Link to="/login">Login</Link> to book a table.
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        <input type="number" min="1" value={guests} onChange={(e) => setGuests(e.target.value)} />
        <select value={tableNumber} onChange={(e) => setTableNumber(e.target.value)}>
          {tables.map((number) => (
            <option key={number} value={number}>Table {number}</option>
          ))}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option>Table</option>
          <option>Birthday party</option>
          <option>Corporate event</option>
        </select>
        <input placeholder="Special requests (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <button type="submit">Book</button>
      </form>

      {message !== '' && <p className={isError ? 'error' : 'success'}>{message}</p>}

      {/* The reservations only show if the user is logged in */}
      {user && (
        <div>
          <h2>My Reservations</h2>
          {reservations.length === 0 ? (
            <p>No reservations yet.</p>
          ) : (
            reservations.map((r) => (
              <div className="card" key={r.id}>
                <p>{r.type} for {r.guests} guests - Table {r.tableNumber}</p>
                <p>{r.date} at {r.time}</p>
                {r.notes !== '' && <p>Notes: {r.notes}</p>}
                <p>Status: {r.status}</p>
                {r.status !== 'Cancelled' && (
                  <button onClick={() => handleCancel(r.id)}>Cancel reservation</button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default Reservations