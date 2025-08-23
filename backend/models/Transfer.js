const mongoose = require('mongoose');

const transferSchema = new mongoose.Schema({
    transactionNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        index: true
    },
    provider: {
        type: String,
        required: true,
        enum: ['Western Union', 'Ria', 'MoneyGram'],
        trim: true
    },
    transactionDirection: {
        type: String,
        required: true,
        enum: ['send', 'pickup'],
        default: 'send'
    },
    amount: {
        type: Number,
        required: true,
        min: 0.01
    },
    fees: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    total: {
        type: Number,
        required: true,
        min: 0.01
    },
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    receiverName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    receiverPhone: {
        type: String,
        required: true,
        trim: true
    },
    receiverAddress: {
        type: String,
        required: true,
        trim: true,
        maxlength: 500
    },
    senderName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },
    senderPhone: {
        type: String,
        required: true,
        trim: true
    },
    notes: {
        type: String,
        trim: true,
        maxlength: 1000
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'cancelled'],
        default: 'completed'
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index für schnelle Suche
transferSchema.index({ provider: 1 });
transferSchema.index({ employee: 1 });
transferSchema.index({ timestamp: -1 });

// Virtueller Feld für den Status
transferSchema.virtual('isActive').get(function() {
    return this.status === 'completed';
});

// Pre-save Hook für Total-Berechnung
transferSchema.pre('save', function(next) {
    if (this.isModified('amount') || this.isModified('fees')) {
        this.total = this.amount + this.fees;
    }
    next();
});

module.exports = mongoose.model('Transfer', transferSchema);
