const express = require('express');
const multer = require('multer');
const {
    register,
    login,
    logout,
    getAllUsers,
    getUserById,
    updateUser,
    changePassword
} = require('../controllers/auth.controller');
const { verifyToken, verifyRole } = require('../middlewares/auth.middleware');

const router = express.Router();

// Configuración subida de imagen
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Auth
router.post('/register', upload.single('image'), register);
router.post('/login', login);
router.post('/logout', verifyToken, logout);

// Users
router.get('/users', verifyToken, verifyRole('admin'), getAllUsers);
router.get('/users/:id', verifyToken, getUserById);
router.put('/users/:id', verifyToken, upload.single('image'), updateUser);
router.put('/change-password', changePassword);

module.exports = router;
