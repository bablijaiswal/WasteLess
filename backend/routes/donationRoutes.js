import express from 'express';
import {
  createDonation,
  deleteDonation,
  getAvailableDonations,
  getDonationById,
  getMyDonations,
  updateDonation,
} from '../controllers/donationController.js';
import { allow, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getAvailableDonations);
router.post('/', protect, allow('donor'), createDonation);
router.get('/my', protect, getMyDonations);
router.get('/:id', getDonationById);
router.put('/:id', protect, updateDonation);
router.delete('/:id', protect, deleteDonation);

export default router;
