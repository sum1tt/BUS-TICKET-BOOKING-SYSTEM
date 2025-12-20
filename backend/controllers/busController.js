const asyncHandler = require('express-async-handler');
const Bus = require('../models/busModel');

const getBuses = asyncHandler(async (req, res) => {
   
    const { from, to, date } = req.query;
    let query = {};
    if (from && to) {
       
        query = {
            from: { $regex: from, $options: 'i' },
            to: { $regex: to, $options: 'i' }
        };
    }
    const buses = await Bus.find(query).lean(); 

 
    if (date) {
       
        const Booking = require('../models/bookingModel'); 

        for (let i = 0; i < buses.length; i++) {
            const bookings = await Booking.find({ bus: buses[i]._id, date });
            let bookedCount = 0;
            bookings.forEach(booking => {
                bookedCount += booking.seats.length;
            });
            buses[i].availableSeats = buses[i].capacity - bookedCount;
        }
    } else {
   
        for (let i = 0; i < buses.length; i++) {
            buses[i].availableSeats = buses[i].capacity;
        }
    }

    res.status(200).json(buses);
});



const getBusById = asyncHandler(async (req, res) => {
    const bus = await Bus.findById(req.params.id);

    if (bus) {
        res.status(200).json(bus);
    } else {
        res.status(404);
        throw new Error('Bus not found');
    }
});


// @route   POST /api/buses
// @access  Private/Admin
const createBus = asyncHandler(async (req, res) => {
    const { name, busNumber, type, capacity, from, to, pickupLocation, dropLocation, departureTime, arrivalTime, price } = req.body;

    if (!name || !busNumber || !capacity || !from || !to || !price || !departureTime || !arrivalTime || !type) {
        res.status(400);
        throw new Error('Please add all fields');
    }

    const busExists = await Bus.findOne({ busNumber });
    if (busExists) {
        res.status(400);
        throw new Error('Bus already exists');
    }

    const bus = await Bus.create({
        name,
        busNumber,
        type,
        capacity,
        from,
        to,
        pickupLocation: pickupLocation || 'Main Bus Stand',
        dropLocation: dropLocation || 'City Center',
        departureTime,
        arrivalTime,
        price
    });

    res.status(201).json(bus);
});


const updateBus = asyncHandler(async (req, res) => {
    const bus = await Bus.findById(req.params.id);

    if (!bus) {
        res.status(404);
        throw new Error('Bus not found');
    }

    const updatedBus = await Bus.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
    });

    res.status(200).json(updatedBus);
});


const deleteBus = asyncHandler(async (req, res) => {
    const bus = await Bus.findById(req.params.id);

    if (!bus) {
        res.status(404);
        throw new Error('Bus not found');
    }

    await bus.deleteOne();

    res.status(200).json({ id: req.params.id });
});

module.exports = {
    getBuses,
    getBusById,
    createBus,
    updateBus,
    deleteBus
};
