const mongoose = require('mongoose');

const dropoutSchema = new mongoose.Schema({
    provider: {
        type: String,
        required: true,
        enum: ['Western Union', 'Ria', 'MoneyGram'],
        trim: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0.01
    },
    reason: {
        type: String,
        required: true,
        enum: ['Kassenabhebung', 'Stornierung', 'Fehler', 'Andere'],
        default: 'Kassenabhebung'
    },
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    notes: {
        type: String,
        trim: true,
        maxlength: 1000
    },
    status: {
        type: String,
        enum: ['active', 'processed', 'cancelled'],
        default: 'active'
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index für schnelle Suche
dropoutSchema.index({ provider: 1 });
dropoutSchema.index({ employee: 1 });
dropoutSchema.index({ timestamp: -1 });
dropoutSchema.index({ status: 1 });

// Virtueller Feld für den Status
dropoutSchema.virtual('isActive').get(function() {
    return this.status === 'active';
});

module.exports = mongoose.model('Dropout', dropoutSchema);
