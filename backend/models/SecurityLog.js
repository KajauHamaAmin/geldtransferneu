const mongoose = require('mongoose');

const securityLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    action: {
        type: String,
        required: true,
        enum: [
            'LOGIN',
            'LOGOUT',
            'PASSWORD_CHANGE',
            'USER_CREATED',
            'USER_UPDATED',
            'USER_DELETED',
            'TRANSFER_CREATED',
            'TRANSFER_DELETED',
            'DROPOUT_CREATED',
            'DROPOUT_DELETED',
            'SHIFT_STARTED',
            'SHIFT_ENDED',
            'PAGE_ACCESS',
            'ADMIN_ACTION'
        ]
    },
    details: {
        type: String,
        required: true,
        trim: true,
        maxlength: 500
    },
    ipAddress: {
        type: String,
        default: '127.0.0.1',
        trim: true
    },
    userAgent: {
        type: String,
        trim: true,
        maxlength: 500
    },
    severity: {
        type: String,
        enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
        default: 'LOW'
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index für schnelle Suche
securityLogSchema.index({ userId: 1 });
securityLogSchema.index({ action: 1 });
securityLogSchema.index({ timestamp: -1 });
securityLogSchema.index({ severity: 1 });

// Virtueller Feld für den Status
securityLogSchema.virtual('isRecent').get(function() {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    return this.timestamp > oneHourAgo;
});

// Statische Methode für häufige Aktionen
securityLogSchema.statics.logEvent = function(userId, action, details, ipAddress = '127.0.0.1') {
    return this.create({
        userId,
        action,
        details,
        ipAddress,
        timestamp: new Date()
    });
};

module.exports = mongoose.model('SecurityLog', securityLogSchema);
