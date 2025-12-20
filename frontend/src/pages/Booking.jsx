import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';

import axios from 'axios';
import { toast } from 'react-toastify';
import AuthContext from '../context/AuthContext';

function Booking() {
    const [bus, setBus] = useState(null);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [bookedSeats, setBookedSeats] = useState([]);
    const [loading, setLoading] = useState(true);

    const { id } = useParams(); // busId




    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useContext(AuthContext);


    useEffect(() => {
        if (!user) {
            navigate('/login');
        }

        const fetchBusAndBookings = async () => {
            try {
                const busRes = await axios.get(`/api/buses/${id}`);
                setBus(busRes.data);

                const today = new Date().toISOString().split('T')[0];
                const bookedRes = await axios.get(`/api/bookings/bus/${id}?date=${today}`);
                setBookedSeats(bookedRes.data);

                setLoading(false);
            } catch (error) {
                toast.error('Could not fetch bus details');
                setLoading(false);
            }




        };

        fetchBusAndBookings();
    }, [id, navigate, user]);


    const toggleSeat = (seatNum) => {
        if (selectedSeats.includes(seatNum)) {
            setSelectedSeats(selectedSeats.filter((s) => s !== seatNum));
            const newPassengers = { ...passengers };
            delete newPassengers[seatNum];
            setPassengers(newPassengers);
        } else {
            setSelectedSeats([...selectedSeats, seatNum]);
        }
    };


    const [bookingDate, setBookingDate] = useState(location.state?.date || new Date().toISOString().split('T')[0]);

    const [passengers, setPassengers] = useState({});

    const updatePassenger = (seat, field, value) => {
        setPassengers(prev => ({
            ...prev,
            [seat]: { ...prev[seat], [field]: value }
        }));
    };

    const onBooking = async () => {
        if (selectedSeats.length === 0) {
            toast.error('Please select seats');
            return;
        }

        // Validate passengers
        for (let seat of selectedSeats) {
            if (!passengers[seat]?.name || !passengers[seat]?.gender) {
                toast.error(`Please enter details for Seat ${seat}`);
                return;
            }
        }

        const passengersList = selectedSeats.map(seat => ({
            seatNumber: seat,
            name: passengers[seat].name,
            gender: passengers[seat].gender,
            age: 25 // Default for now
        }));

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            }
            await axios.post('/api/bookings', {
                busId: id,
                date: bookingDate,
                seats: selectedSeats,
                passengers: passengersList,
                totalAmount: selectedSeats.length * bus.price,
                paymentDetails: {
                    paymentId: 'PAY' + Math.floor(Math.random() * 1000000),
                    paymentMethod: 'Credit Card',
                    paymentStatus: 'Success'
                }
            }, config);



            toast.success('Booking Successful!');
            navigate('/mybookings');

        } catch (error) {
            console.error(error.response?.data?.message);
            const msg = error.response?.data?.message || 'Booking Failed';
            setErrorMessage(msg);
            toast.error(msg);

            if (error.response?.status === 401) {
                // user might be expired
                // We should probably redirect or use context logout if available, but for now just redirect
                // navigate('/login'); // But context state remains... 
                // Better to not auto-redirect without clearing state, user can click logout.
            }
        }



    }

    if (loading) return <h3>Loading...</h3>;

    if (!bus) return <h3>Bus not found (No Data)</h3>;


    return (
        <div className='booking-container' style={{ padding: '20px' }}>
            <div style={{ marginBottom: '20px', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
                <h2>Book {bus.name}</h2>
                <p className='route-info'>{bus.from} ➔ {bus.to}</p>
                <p style={{ fontSize: '0.9em', color: '#666' }}>
                    Pickup: <strong>{bus.pickupLocation || 'Main Stand'}</strong> | Drop: <strong>{bus.dropLocation || 'City Center'}</strong>
                </p>
                <p className='timing-info' style={{ marginTop: '10px', fontWeight: 'bold' }}>
                    Departure: {bus.departureTime}  ---  Arrival: {bus.arrivalTime}
                </p>
                <p>Date: {bookingDate}</p>
            </div>

            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>

                <div style={{ flex: 1 }}>
                    <h3>Lower Deck</h3>
                    <div className='seat-grid'>
                        {[...Array(Math.floor(bus.capacity / 2)).keys()].map(i => {
                            const seatNum = i + 1;
                            return renderSeat(seatNum);
                        })}
                    </div>

                    <h3>Upper Deck</h3>
                    <div className='seat-grid'>
                        {[...Array(bus.capacity - Math.floor(bus.capacity / 2)).keys()].map(i => {
                            const seatNum = Math.floor(bus.capacity / 2) + i + 1;
                            return renderSeat(seatNum);
                        })}
                    </div>
                </div>

                <div className='booking-summary' style={{ flex: 1, minWidth: '300px' }}>
                    <h3>Passenger Details</h3>
                    {selectedSeats.length === 0 ? <p>Select seats to enter details</p> : (
                        <div>
                            {selectedSeats.map(seat => (
                                <div key={seat} style={{ marginBottom: '10px', padding: '10px', border: '1px solid #ccc' }}>
                                    <strong>Seat {seat}</strong>
                                    <input
                                        type="text"
                                        placeholder="Name"
                                        style={{ display: 'block', margin: '5px 0', width: '100%', padding: '5px' }}
                                        onChange={(e) => updatePassenger(seat, 'name', e.target.value)}
                                    />
                                    <select
                                        style={{ width: '100%', padding: '5px' }}
                                        onChange={(e) => updatePassenger(seat, 'gender', e.target.value)}
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                </div>
                            ))}
                        </div>
                    )}

                    <p>Total: ₹{selectedSeats.length * bus.price}</p>
                    <button className='btn btn-block' onClick={onBooking}>Confirm Booking</button>
                </div>
            </div>
        </div>
    );


    function renderSeat(seatNum) {
        const isSelected = selectedSeats.includes(seatNum);
        const bookedInfo = bookedSeats.find(b => b.seat === seatNum);
        const isBooked = !!bookedInfo;
        const seatColor = isBooked ? (bookedInfo.gender === 'Female' ? 'pink' : 'gray') : (isSelected ? 'green' : 'white');

        return (
            <div
                key={seatNum}
                className={`seat`}
                style={{ backgroundColor: seatColor, color: (isBooked || isSelected) ? 'white' : 'black', cursor: isBooked ? 'not-allowed' : 'pointer' }}
                onClick={() => !isBooked && toggleSeat(seatNum)}
            >
                {seatNum}
            </div>
        )
    }
}

export default Booking;

