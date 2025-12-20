const mongoose = require('mongoose');
const dotenv = require('dotenv');
const colors = require('colors');
const Bus = require('./models/busModel');
const connectDB = require('./config/db');

dotenv.config();

connectDB();

const buses = [
    {
        name: 'Royal Travels',
        busNumber: 'MH-12-AB-1234',
        type: 'AC Sleeper',
        capacity: 20,
        from: 'Mumbai',
        to: 'Pune',
        departureTime: '10:00 PM',
        arrivalTime: '06:00 AM',
        price:500
    },
    {
        name: 'VRL Logistic',
        busNumber: 'KA-01-XY-9876',
        type: 'Non-AC Seater',
        capacity: 40,
        from: 'Bangalore',
        to: 'Chennai',
        departureTime: '09:00 PM',
        arrivalTime: '05:00 AM',
        price:1000
    },
    {
        name: 'Laxmi Holidays',
        busNumber: 'Dl-01-XY-5643',
        type: 'AC Seater',
        capacity: 32,
        from: 'Delhi',
        to: 'Manali',
        departureTime: '08:00 PM',
        arrivalTime: '10:00 AM',
        price: 1000
    }
];

const seedBuses = async () => {
    try {
        await Bus.deleteMany();
        console.log('Buses cleared'.red.inverse);

        await Bus.insertMany(buses);
        console.log('Data Imported'.green.inverse);

        process.exit();
    } catch (error) {
        console.error(`${error}`.red.inverse);
        process.exit(1);
    }
}

seedBuses();
