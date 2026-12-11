import express from 'express';
import {
  createFoodRequest,
  getRequestsForDonation,
  updateRequestStatus,
} from '../controllers/requestController.js';
import { allow, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, allow('receiver'), createFoodRequest);
router.get('/donation/:donationId', protect, getRequestsForDonation);
router.put('/:id/status', protect, updateRequestStatus);

export default router;
