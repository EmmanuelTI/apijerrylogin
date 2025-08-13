const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    gmail: { type: String, required: true, unique: true },
    username: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'user'], default: 'user' },
    image: { type: String, default: null } // ruta de imagen
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
