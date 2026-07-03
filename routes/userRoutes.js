// routes/userRoutes.js

const express = require('express');
const router = express.Router();
const {
  getAllUsers, getUserById,
  createUser, updateUser, deleteUser
} = require('../controllers/userController');
const protect = require('../middleware/protect');

// All routes below this line require a valid token
router.use(protect);

router.get('/',       getAllUsers);
router.get('/:id',    getUserById);
router.post('/',      createUser);
router.put('/:id',    updateUser);
router.delete('/:id', deleteUser);

module.exports = router;