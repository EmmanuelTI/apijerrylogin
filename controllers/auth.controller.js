const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const TokenBlacklist = require('../models/TokenBlacklist');
require('dotenv').config();

// =========================
// Registro de usuario
// =========================
const register = async (req, res) => {
    try {
        const { gmail, username, password, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const image = req.file ? `/uploads/${req.file.filename}` : null;

        const newUser = new User({ gmail, username, password: hashedPassword, role, image });
        await newUser.save();
        res.json({ message: 'Usuario registrado', user: newUser });
    } catch (error) {
        res.status(500).json({ message: 'Error registrando usuario', error });
    }
};

// =========================
// Login
// =========================
const login = async (req, res) => {
    try {
        const { gmail, password } = req.body;
        const user = await User.findOne({ gmail });
        if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ message: 'Contraseña incorrecta' });

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({
            message: 'Login exitoso',
            token,
            username: user.username,  // <-- aquí el username
            role: user.role           // <-- aquí el role
        });
    } catch (error) {
        res.status(500).json({ message: 'Error en login', error });
    }
};


// =========================
// Logout
// =========================
const logout = async (req, res) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(400).json({ message: 'Token requerido' });

    const decoded = jwt.decode(token);
    const expiresAt = new Date(decoded.exp * 1000);

    await new TokenBlacklist({ token, expiresAt }).save();
    res.json({ message: 'Logout exitoso' });
};

// =========================
// Obtener todos los usuarios
// =========================
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error obteniendo usuarios', error });
    }
};

// =========================
// Obtener usuario por ID
// =========================
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Error obteniendo usuario', error });
    }
};

// =========================
// Actualizar usuario
// =========================
const updateUser = async (req, res) => {
    try {
        const { gmail, username, role } = req.body;
        const updateData = { gmail, username, role };

        if (req.file) updateData.image = `/uploads/${req.file.filename}`;

        const updatedUser = await User.findByIdAndUpdate(req.params.id, updateData, { new: true });
        if (!updatedUser) return res.status(404).json({ message: 'Usuario no encontrado' });

        res.json({ message: 'Usuario actualizado', user: updatedUser });
    } catch (error) {
        res.status(500).json({ message: 'Error actualizando usuario', error });
    }
};

// =========================
// Cambiar contraseña con username y gmail
// =========================
const changePassword = async (req, res) => {
    try {
        const { gmail, username, newPassword } = req.body;

        const user = await User.findOne({ gmail, username });
        if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        res.json({ message: 'Contraseña actualizada correctamente' });
    } catch (error) {
        res.status(500).json({ message: 'Error cambiando contraseña', error });
    }
};

module.exports = {
    register,
    login,
    logout,
    getAllUsers,
    getUserById,
    updateUser,
    changePassword
};
