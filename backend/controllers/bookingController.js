const asyncHandler = require('express-async-handler');
const Booking = require('../models/bookingModel');
const Bus = require('../models/busModel');


const createBooking = asyncHandler(async (req, res) => {
    const { busId, date, seats, totalAmount, paymentDetails, passengers } = req.body;

    if (!busId || !date || !seats || seats.length === 0) {

        res.status(400);
        throw new Error('No booking data found');
    }


  
    const existingBookings = await Booking.find({ bus: busId, date });

    let bookedSeats = [];
    existingBookings.forEach((booking) => {
        bookedSeats = [...bookedSeats, ...booking.seats];
    });

    const isAvailable = seats.every((seat) => !bookedSeats.includes(seat));

    if (!isAvailable) {
        res.status(400);
        throw new Error('Some seats are already booked');
    }

    const booking = await Booking.create({
        user: req.user._id,
        bus: busId,
        date,
        seats,
        passengers,
        totalAmount,

        paymentDetails: paymentDetails || {
            paymentId: 'TXN' + Date.now(),
            paymentMethod: 'Card',
            paymentStatus: 'Paid'
        }
    });

    res.status(201).json(booking);

});


const getMyBookings = asyncHandler(async (req, res) => {
    const bookings = await Booking.find({ user: req.user._id }).populate('bus');
    res.status(200).json(bookings);
});

const getAllBookings = asyncHandler(async (req, res) => {
    const bookings = await Booking.find({}).populate('bus').populate('user', 'name email');
    res.status(200).json(bookings);
});


const getBookingsByBus = asyncHandler(async (req, res) => {
    const { busId } = req.params;
    const { date } = req.query;

    if (!busId || !date) {
        res.status(400);
        throw new Error('Bus ID and date are required');
    }

    const bookings = await Booking.find({ bus: busId, date });
    let bookedSeats = [];
    bookings.forEach((booking) => {
       
        if (booking.passengers && booking.passengers.length > 0) {
            booking.passengers.forEach(p => {
                bookedSeats.push({ seat: p.seatNumber, gender: p.gender });
            });
        } else {
         
            booking.seats.forEach(s => bookedSeats.push({ seat: s, gender: 'Male' }));
        }
    });

    res.status(200).json(bookedSeats);

});

module.exports = {
    createBooking,
    getMyBookings,
    getAllBookings,
    getBookingsByBus
};

