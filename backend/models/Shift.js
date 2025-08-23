const mongoose = require('mongoose');

const shiftSchema = new mongoose.Schema({
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    startTime: {
        type: Date,
        required: true
    },
    endTime: {
        type: Date,
        default: null
    },
    workTime: {
        type: Number, // in Minuten
        default: 0,
        min: 0
    },
    breakTime: {
        type: Number, // in Minuten
        default: 0,
        min: 0
    },
    overtime: {
        type: Number, // in Minuten
        default: 0,
        min: 0
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'paused'],
        default: 'active'
    },
    notes: {
        type: String,
        trim: true,
        maxlength: 500
    }
}, {
    timestamps: true
});

// Index für schnelle Suche
shiftSchema.index({ employee: 1 });
shiftSchema.index({ startTime: -1 });
shiftSchema.index({ status: 1 });

// Virtueller Feld für den Status
shiftSchema.virtual('isActive').get(function() {
    return this.status === 'active' && !this.endTime;
});

// Virtueller Feld für die Gesamtzeit
shiftSchema.virtual('totalTime').get(function() {
    if (this.endTime && this.startTime) {
        return Math.floor((this.endTime - this.startTime) / 1000 / 60);
    }
    return 0;
});

// Pre-save Hook für Zeitberechnungen
shiftSchema.pre('save', function(next) {
    if (this.endTime && this.startTime) {
        const totalMinutes = Math.floor((this.endTime - this.startTime) / 1000 / 60);
        this.workTime = Math.max(0, totalMinutes - this.breakTime);
        
        // Überstunden berechnen (über 8 Stunden = 480 Minuten)
        this.overtime = Math.max(0, this.workTime - 480);
    }
    next();
});

module.exports = mongoose.model('Shift', shiftSchema);
