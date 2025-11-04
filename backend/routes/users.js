import express from 'express';
import { getUserProfile, updateUserProfile, addUserNote, deleteUserNote } from '../controllers/userController.js';
import { auth } from '../middleware/auth.js';
import { validateNote } from '../middleware/validation.js';

const router = express.Router();

// Все роуты требуют аутентификации
router.get('/profile', auth, getUserProfile);
router.put('/profile', auth, updateUserProfile);
router.post('/notes', auth, validateNote, addUserNote);
router.delete('/notes/:noteId', auth, deleteUserNote);
// router.get('/all', auth, getAllUsers);

export default router;
