const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getUsers,
  createWarden,
  approveStudent,
  createRoom,
  getRooms,
  allocateRoom,
  createBillingCycle,
  getAllPayments,
  deleteUser
} = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/authMiddleware');

// Gated for Admin role
router.use(protect);
router.use(authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.post('/wardens', createWarden);
router.put('/students/:id/approve', approveStudent);
router.route('/rooms')
  .post(createRoom)
  .get(getRooms);
router.put('/allocate-room', allocateRoom);
router.post('/billing', createBillingCycle);
router.get('/payments', getAllPayments);
router.delete('/users/:id', deleteUser);

module.exports = router;
