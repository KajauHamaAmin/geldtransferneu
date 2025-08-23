const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3,
        maxlength: 50,
        index: true
    },
    password: {
        type: String,
        required: true,
        minlength: 4
    },
    firstName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    lastName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    phoneNumber: {
        type: String,
        required: true,
        trim: true
    },
    birthDate: {
        type: Date,
        required: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 255
    },
    address: {
        type: String,
        trim: true,
        maxlength: 500
    },
    department: {
        type: String,
        trim: true,
        maxlength: 100
    },
    position: {
        type: String,
        trim: true,
        maxlength: 100
    },
    profileImage: {
        type: String,
        default: ''
    },
    role: {
        type: String,
        enum: ['ADMIN', 'MANAGER', 'MITARBEITER'],
        default: 'MITARBEITER'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    created: {
        type: Date,
        default: Date.now
    },
    lastLogin: {
        type: Date
    }
}, {
    timestamps: true
});

// Index für schnelle Suche
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });

// Virtueller Feld für den vollen Namen
userSchema.virtual('fullName').get(function() {
    return `${this.firstName} ${this.lastName}`;
});

// JSON Serialisierung (Passwort ausblenden)
userSchema.methods.toJSON = function() {
    const user = this.toObject();
    delete user.password;
    return user;
};

module.exports = mongoose.model('User', userSchema);
