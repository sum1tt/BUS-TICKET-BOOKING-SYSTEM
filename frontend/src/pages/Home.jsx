import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaSearch } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

function Home() {
    const [buses, setBuses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        from: '',
        to: '',
        date: '', // We should pass this to booking
    });

    const { from, to, date } = formData;

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value,
        }));
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            let query = `?from=${from}&to=${to}&date=${date}`;
            const { data } = await axios.get(`/api/buses${query}`);

            setBuses(data);
            if (data.length === 0) {
                toast.info('No buses found for this route');
            }
        } catch (error) {
            toast.error('Error fetching buses');
        }
        setLoading(false);
    };

    useEffect(() => {
        const fetchAll = async () => {
            setLoading(true);
            try {
                const { data } = await axios.get('/api/buses');
                setBuses(data);
            } catch (e) { console.log(e); }
            setLoading(false);
        }
        fetchAll();
    }, []);

    return (
        <>
            <section className='heading'>
                <h1>Find Your Bus</h1>
                <p>Search for available buses</p>
            </section>

            <section className='form'>
                <form onSubmit={onSubmit}>
                    <div className='form-group'>
                        <label>From</label>
                        <input type='text' className='form-control' name='from' value={from} onChange={onChange} placeholder='City' />
                    </div>
                    <div className='form-group'>
                        <label>To</label>
                        <input type='text' className='form-control' name='to' value={to} onChange={onChange} placeholder='City' />
                    </div>
                    <div className='form-group'>
                        <label>Date</label>
                        <input type='date' className='form-control' name='date' value={date} onChange={onChange} />
                    </div>
                    <div className='form-group'>
                        <button type='submit' className='btn btn-block'><FaSearch /> Search</button>
                    </div>
                </form>
            </section>

            <section className='content'>
                {loading ? <h3>Loading...</h3> : (
                    <div className='bus-list'>
                        {buses.length > 0 ? (
                            buses.map((bus) => (
                                <div key={bus._id} className='bus-card'>
                                    <h3>{bus.name} ({bus.type})</h3>
                                    <p className='route'>{bus.from} - {bus.to}</p>
                                    <div className='details'>
                                        <span>{bus.departureTime} - {bus.arrivalTime}</span>
                                        <span>Price: ₹{bus.price}</span>
                                        <span>Seats: {bus.capacity}</span>
                                        <span style={{ fontWeight: 'bold', color: 'green' }}>
                                            Available: {bus.availableSeats !== undefined ? bus.availableSeats : bus.capacity}
                                        </span>
                                    </div>
                                    <Link to={`/booking/${bus._id}`} state={{ date: date || new Date().toISOString().split('T')[0] }} className='btn btn-sm'>Book Now</Link>


                                </div>
                            ))
                        ) : (<p>No buses found</p>)}
                    </div>
                )}
            </section>
        </>
    );
}

export default Home;
