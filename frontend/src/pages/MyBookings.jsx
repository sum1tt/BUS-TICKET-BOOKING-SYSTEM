import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import AuthContext from '../context/AuthContext';

function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    useEffect(() => {
        if (!user) {
            navigate('/login');
        } else {
            fetchBookings();
        }
    }, [user, navigate]);

    const fetchBookings = async () => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` }
            };
            const { data } = await axios.get('/api/bookings/mybookings', config);
            setBookings(data);
        } catch (error) {
            toast.error('Failed to fetch bookings');
        }
    }

    return (
        <div className='my-bookings'>
            <h1>My Bookings</h1>
            {bookings.length > 0 ? (
                bookings.map(booking => (
                    <div key={booking._id} className='booking-card bus-card'>
                        <h3>Booking ID: {booking._id}</h3>
                        {booking.bus ? (
                            <>
                                <p>{booking.bus.name} ({booking.bus.busNumber})</p>
                                <p>{booking.bus.from} - {booking.bus.to}</p>
                                <p>Date: {booking.date}</p>
                                <p>Seats: {booking.seats.join(', ')}</p>
                                <p>Total: ${booking.totalAmount}</p>
                                <p>Status: <span style={{ color: 'green', fontWeight: 'bold' }}>{booking.status || 'Confirmed'}</span></p>
                                <button className='btn btn-sm btn-reverse' style={{ marginTop: '10px' }} onClick={() => {
                                    const printContent = `
                                        <div style="font-family: Arial, sans-serif; padding: 20px; border: 2px solid #000; max-width: 600px; margin: 0 auto;">
                                            <h1 style="text-align: center; color: #333;">Smart Bus Ticket</h1>
                                            <hr />
                                            <div style="margin-bottom: 20px;">
                                                <p><strong>Booking ID:</strong> ${booking._id}</p>
                                                <p><strong>Passenger:</strong> ${user.name}</p>
                                                <p><strong>Email:</strong> ${user.email}</p>
                                            </div>
                                            <div style="background-color: #f4f4f4; padding: 15px; border-radius: 5px;">
                                                <h3 style="margin-top: 0;">Bus Details</h3>
                                                <p><strong>Operator:</strong> ${booking.bus.name} (${booking.bus.type})</p>
                                                <p><strong>Bus Number:</strong> ${booking.bus.busNumber}</p>
                                                <p><strong>Route:</strong> ${booking.bus.from} ➝ ${booking.bus.to}</p>
                                                <p><strong>Date:</strong> ${booking.date}</p>
                                                <p><strong>Time:</strong> ${booking.bus.departureTime} - ${booking.bus.arrivalTime}</p>
                                            </div>
                                            <div style="margin-top: 20px;">
                                                <p><strong>Seats:</strong> ${booking.seats.join(', ')}</p>
                                                <p><strong>Total Amount:</strong> ₹{booking.totalAmount}</p>
                                                <p><strong>Status:</strong> ${booking.status || 'Confirmed'}</p>
                                            </div>
                                            <hr />
                                            <div style="text-align: center; font-size: 12px; color: #777;">
                                                <p>Helpline: +91-9876543210 | support@smartbus.com</p>
                                                <p>Have a safe journey!</p>
                                            </div>
                                        </div>
                                    `;
                                    const printWindow = window.open('', '', 'width=800,height=600');
                                    printWindow.document.write('<html><head><title>Print Ticket</title></head><body>');
                                    printWindow.document.write(printContent);
                                    printWindow.document.write('</body></html>');
                                    printWindow.document.close();
                                    printWindow.print();
                                }}>Download Ticket</button>

                            </>
                        ) : (
                            <p>Bus info unavailable</p>
                        )}
                    </div>
                ))
            ) : (<p>No bookings found</p>)}
        </div>
    );
}

export default MyBookings;
