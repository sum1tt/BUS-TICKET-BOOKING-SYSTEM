const mongoose = require('mongoose');

const bookingSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        bus: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Bus',
        },
        date: {
            type: String, 
            required: true,
        },
        seats: {
            type: [Number],
            required: true,
        },
        totalAmount: {
            type: Number,
            required: true,
        },
        status: {
            type: String,
            required: true,
            default: 'Confirmed'
        }

    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Booking', bookingSchema);
