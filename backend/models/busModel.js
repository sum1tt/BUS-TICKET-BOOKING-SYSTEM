const mongoose = require('mongoose');

const busSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        busNumber: {
            type: String,
            required: true,
            unique: true,
        },
        type: {
            type: String,
            required: true, // AC, Non-AC, Sleeper, Seater
        },
        capacity: {
            type: Number,
            required: true,
        },
        from: {
            type: String,
            required: true,
        },
        to: {
            type: String,
            required: true,
        },
        departureTime: {
            type: String,
            required: true,
        },
        arrivalTime: {
            type: String,
            required: true,
        },
        price: {
            type: Number,
            required: true,
        },
        
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Bus', busSchema);
