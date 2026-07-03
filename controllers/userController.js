// controllers/userController.js

const User = require('../models/userModel');
const AppError = require('../utils/AppError');

const getAllUsers = async (req, res, next) => {
  try {
    // 1. Get query params — use defaults if not provided
    const page   = parseInt(req.query.page)   || 1;
    const limit  = parseInt(req.query.limit)  || 10;
    const search = req.query.search           || '';
    const sort   = req.query.sort             || 'createdAt';

    // 2. Calculate how many documents to skip
    const skip = (page - 1) * limit;
    // page 1 → skip 0   (show docs 1-10)
    // page 2 → skip 10  (show docs 11-20)
    // page 3 → skip 20  (show docs 21-30)

    // 3. Build search filter
    const filter = search
      ? {
          $or: [
            { name:  { $regex: search, $options: 'i' } }, // i = case insensitive
            { email: { $regex: search, $options: 'i' } }
          ]
        }
      : {}; // empty filter = return all users

    // 4. Run both queries at the same time (faster)
    const [users, totalUsers] = await Promise.all([
      User.find(filter)
          .sort(sort)
          .skip(skip)
          .limit(limit),
      User.countDocuments(filter) // total count for pagination info
    ]);

    // 5. Calculate total pages
    const totalPages = Math.ceil(totalUsers / limit);

    res.json({
      success: true,
      message: 'Users fetched',
      pagination: {
        totalUsers,
        totalPages,
        currentPage: page,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      },
      data: users
    });

  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new AppError('User not found', 404)); // custom error
    }
    res.json({ success: true, message: 'User fetched', data: user });
  } catch (error) {
    next(error);
  }
};

const createUser = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return next(new AppError('Name and email are required', 400));
    }
    const user = await User.create({ name, email });
    res.status(201).json({ success: true, message: 'User created', data: user });
  } catch (error) {
    next(error); // catches duplicate email error from MongoDB
  }
};

const updateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!user) {
      return next(new AppError('User not found', 404));
    }
    res.json({ success: true, message: 'User updated', data: user });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return next(new AppError('User not found', 404));
    }
    res.json({ success: true, message: 'User deleted', data: null });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser };