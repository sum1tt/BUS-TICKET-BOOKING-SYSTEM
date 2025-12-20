import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import AuthContext from '../context/AuthContext';

function AdminDashboard() {
    const [buses, setBuses] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        busNumber: '',
        type: 'AC',
        capacity: 40,
        from: '',
        to: '',
        departureTime: '',
        arrivalTime: '',
        price: 0
    });

    const { name, busNumber, type, capacity, from, to, departureTime, arrivalTime, price } = formData;

    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    useEffect(() => {
        if (!user || !user.isAdmin) {
            navigate('/');
        }
        fetchBuses();
    }, [user, navigate]);

    const fetchBuses = async () => {
        try {
            const { data } = await axios.get('/api/buses');
            setBuses(data);
        } catch (e) {
            toast.error('Failed to load buses');
        }
    }

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value
        }))
    }

    const onSubmit = async (e) => {
        e.preventDefault();
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` }
            };
            await axios.post('/api/buses', formData, config);
            toast.success('Bus added successfully');
            fetchBuses();
            setFormData({
                name: '',
                busNumber: '',
                type: 'AC',
                capacity: 40,
                from: '',
                to: '',
                departureTime: '',
                arrivalTime: '',
                price: 0
            });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error adding bus');
        }
    }

    const onDelete = async (id) => {
        if (window.confirm('Are you sure?')) {
            try {
                const config = {
                    headers: { Authorization: `Bearer ${user.token}` }
                };
                await axios.delete(`/api/buses/${id}`, config);
                toast.success('Bus deleted');
                fetchBuses();
            } catch (e) {
                toast.error('Error deleting bus');
            }
        }
    }

    return (
        <div className='admin-container'>
            <h1>Admin Dashboard</h1>

            <div className='add-bus-form'>
                <h3>Add New Bus</h3>
                <form onSubmit={onSubmit}>
                    <div className='form-group'>
                        <input type='text' name='name' value={name} onChange={onChange} placeholder='Bus Name' required />
                    </div>
                    <div className='form-group'>
                        <input type='text' name='busNumber' value={busNumber} onChange={onChange} placeholder='Bus Number' required />
                    </div>
                    <div className='form-group'>
                        <input type='text' name='from' value={from} onChange={onChange} placeholder='From' required />
                    </div>
                    <div className='form-group'>
                        <input type='text' name='to' value={to} onChange={onChange} placeholder='To' required />
                    </div>
                    <div className='form-group'>
                        <input type='text' name='departureTime' value={departureTime} onChange={onChange} placeholder='Departure Time' required />
                    </div>
                    <div className='form-group'>
                        <input type='text' name='arrivalTime' value={arrivalTime} onChange={onChange} placeholder='Arrival Time' required />
                    </div>
                    <div className='form-group'>
                        <input type='number' name='price' value={price} onChange={onChange} placeholder='Price' required />
                    </div>
                    <button type='submit' className='btn'>Add Bus</button>
                </form>
            </div>

            <div className='bus-list-admin'>
                <h3>Manage Buses</h3>
                {buses.map(bus => (
                    <div key={bus._id} className='bus-card'>
                        <p>{bus.name} ({bus.busNumber})</p>
                        <p>{bus.from} - {bus.to}</p>
                        <button className='btn btn-sm btn-reverse' onClick={() => onDelete(bus._id)}>Delete</button>
                    </div>
                ))}
            </div>

            <div className='admin-bookings' style={{ marginTop: '40px' }}>
                <h3>All Bookings</h3>
                <AdminBookingsList />
            </div>
        </div>
    );
}

function AdminBookingsList() {
    const [bookings, setBookings] = useState([]);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const fetchAllBookings = async () => {
            try {
                const config = {
                    headers: { Authorization: `Bearer ${user.token}` }
                };
                const { data } = await axios.get('/api/bookings', config);
                setBookings(data);
            } catch (e) {
                console.error(e);
            }
        };
        fetchAllBookings();
    }, [user]);

    return (
        <div className='bus-list'>
            {bookings.length > 0 ? (
                bookings.map(booking => (
                    <div key={booking._id} className='bus-card' style={{ borderLeft: '5px solid #000' }}>
                        <p><strong>ID:</strong> {booking._id}</p>
                        <p><strong>User:</strong> {booking.user ? booking.user.name : 'Unknown'} ({booking.user?.email})</p>
                        <p><strong>Bus:</strong> {booking.bus ? `${booking.bus.name} (${booking.bus.from}-${booking.bus.to})` : 'Deleted Bus'}</p>
                        <p><strong>Date:</strong> {booking.date} | <strong>Seats:</strong> {booking.seats.join(', ')}</p>
                        <p><strong>Total:</strong> ₹{booking.totalAmount}</p>
                        {booking.paymentDetails && (
                            <div style={{ background: '#e0ffe0', padding: '5px', marginTop: '5px', fontSize: '0.9em' }}>
                                <p><strong>Payment ID:</strong> {booking.paymentDetails.paymentId}</p>
                                <p><strong>Method:</strong> {booking.paymentDetails.paymentMethod}</p>
                                <p><strong>Status:</strong> {booking.paymentDetails.paymentStatus}</p>
                            </div>
                        )}
                    </div>

                ))
            ) : <p>No bookings found</p>}
        </div>
    );
}


export default AdminDashboard;
