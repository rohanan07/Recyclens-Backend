const mongoose = require('mongoose');

const WasteReportSchema = new mongoose.Schema({
    citizenId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    // --- NEW FIELD ---
    assignedWorkerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null, // No worker assigned initially
    },
    imageUrl: {
        type: String,
        required: true,
    },
    cleanedImageUrl: {
        type: String,
        default: null,
    },
    location: {
        type: {
            type: String,
            enum: ['Point'],
            required: true
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            required: true
        }
    },
    address: {
        type: String,
        required: true,
    },
    wasteType: {
        type: String,
        enum: [
            'e_waste',
            'domestic_waste',
            'construction_waste',
            'biomedical_waste',
            'industrial_waste',
            'agricultural_waste',
            'hazardous_waste',
            'plastic_waste',
            'litter',
            'unknown',
            // Added the simpler versions as well for backwards compatibility
            'domestic',
            'plastic',
            'hazardous',
            'organic'
        ],
        required: true,
    },
    weight: {
        type: Number,
        required: true,
    },
    status: {
        type: String,
        // --- UPDATED STATUSES ---
        enum: ['pending', 'approved', 'assigned', 'cleaned', 'rejected'],
        default: 'pending',
    },
    aiVerified: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

WasteReportSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('WasteReport', WasteReportSchema);