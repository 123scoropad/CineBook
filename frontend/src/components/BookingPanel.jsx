
import { useEffect, useState } from 'react';
import { Ticket, Armchair, CalendarDays } from 'lucide-react';

const API = import.meta.env.VITE_API_URL;

const getList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.value)) return data.value;
  return [];
};

export default function BookingPanel({ movie, user, onLogin }) {
  const [showtimes, setShowtimes] = useState([]);
  const [seats, setSeats] = useState([]);
  const [halls, setHalls] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingSeats, setBookingSeats] = useState([]);

  const [selectedShowtime, setSelectedShowtime] = useState('');
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const endpoints = [
          'showtimes',
          'seats',
          'cinema-halls',
          'bookings',
          'booking-seats',
        ];

        const responses = await Promise.all(
          endpoints.map((endpoint) =>
            fetch(`${API}/${endpoint}`)
          )
        );

        if (responses.some((response) => !response.ok)) {
          throw new Error('Could not load booking information.');
        }

        const data = await Promise.all(
          responses.map((response) => response.json())
        );

        setShowtimes(getList(data[0]).filter(
          (item) => item.MovieID === movie.MovieID && item.IsActive
        ));
        setSeats(getList(data[1]));
        setHalls(getList(data[2]));
        setBookings(getList(data[3]));
        setBookingSeats(getList(data[4]));
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [movie.MovieID]);

  const currentShowtime = showtimes.find(
    (item) => String(item.ShowtimeID) === selectedShowtime
  );

  const currentHall = halls.find(
    (hall) => hall.HallID === currentShowtime?.HallID
  );

  const confirmedBookingIds = bookings
    .filter((booking) => booking.Status === 'Confirmed')
    .map((booking) => booking.BookingID);

  const occupiedSeatIds = bookingSeats
    .filter((item) =>
      item.ShowtimeID === currentShowtime?.ShowtimeID &&
      confirmedBookingIds.includes(item.BookingID)
    )
    .map((item) => item.SeatID);

  const availableSeats = seats.filter(
    (seat) => seat.HallID === currentShowtime?.HallID
  );

  const toggleSeat = (seatId) => {
    if (occupiedSeatIds.includes(seatId)) return;

    setSelectedSeats((previous) =>
      previous.includes(seatId)
        ? previous.filter((id) => id !== seatId)
        : [...previous, seatId]
    );
  };

  const totalPrice = selectedSeats.length *
    Number(currentShowtime?.TicketPrice || 0);

  const handleBooking = async () => {
    if (!user) {
      onLogin();
      return;
    }

    if (!selectedShowtime || selectedSeats.length === 0) {
      setMessage('Select a showtime and at least one seat.');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      const bookingResponse = await fetch(`${API}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          UserID: user.UserID,
          ShowtimeID: Number(selectedShowtime),
          Status: 'Confirmed',
          TotalPrice: totalPrice,
        }),
      });

      const booking = await bookingResponse.json();

      if (!bookingResponse.ok) {
        throw new Error(booking.message || 'Booking failed.');
      }

      for (const seatId of selectedSeats) {
        const seatResponse = await fetch(`${API}/booking-seats`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            BookingID: booking.BookingID,
            ShowtimeID: Number(selectedShowtime),
            SeatID: seatId,
            Price: Number(currentShowtime.TicketPrice),
          }),
        });

        if (!seatResponse.ok) {
          const error = await seatResponse.json();
          throw new Error(error.message || 'Could not save selected seats.');
        }
      }

      setMessage(`Booking #${booking.BookingID} confirmed!`);
      setSelectedSeats([]);

      const updated = await fetch(`${API}/booking-seats`);
      setBookingSeats(getList(await updated.json()));
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading booking options...</p>;

  return (
    <div className="booking-panel">
      <h3><CalendarDays size={20} /> Choose a showtime</h3>

      {showtimes.length === 0 ? (
        <p>No showtimes available for this movie.</p>
      ) : (
        <div className="showtime-options">
          {showtimes.map((showtime) => (
            <button
              key={showtime.ShowtimeID}
              className={`showtime-option ${
                selectedShowtime === String(showtime.ShowtimeID)
                  ? 'active'
                  : ''
              }`}
              onClick={() => {
                setSelectedShowtime(String(showtime.ShowtimeID));
                setSelectedSeats([]);
                setMessage('');
              }}
            >
              {new Date(showtime.StartTime).toLocaleString()}
              <strong>{showtime.TicketPrice} MDL</strong>
            </button>
          ))}
        </div>
      )}

      {currentShowtime && (
        <>
          <p className="booking-hall">
            {currentHall?.HallName || 'Cinema hall'}
          </p>

          <h3><Armchair size={20} /> Select your seats</h3>

          <div className="seat-legend">
            <span>Available</span>
            <span>Selected</span>
            <span>Occupied</span>
          </div>

          <div className="seat-grid">
            {availableSeats.map((seat) => {
              const occupied = occupiedSeatIds.includes(seat.SeatID);
              const selected = selectedSeats.includes(seat.SeatID);

              return (
                <button
                  key={seat.SeatID}
                  disabled={occupied}
                  className={`seat ${
                    occupied ? 'occupied' : selected ? 'selected' : ''
                  }`}
                  onClick={() => toggleSeat(seat.SeatID)}
                  title={`Row ${seat.RowLabel}, seat ${seat.SeatNumber}`}
                >
                  {seat.RowLabel}{seat.SeatNumber}
                </button>
              );
            })}
          </div>

          <div className="booking-summary">
            <span>{selectedSeats.length} seat(s) selected</span>
            <strong>Total: {totalPrice} MDL</strong>
          </div>

          <button
            className="btn-primary btn-large booking-confirm"
            onClick={handleBooking}
            disabled={saving || selectedSeats.length === 0}
          >
            <Ticket size={18} />
            {saving ? 'Processing...' : 'Confirm booking'}
          </button>
        </>
      )}

      {message && <p className="booking-message">{message}</p>}
    </div>
  );
}
