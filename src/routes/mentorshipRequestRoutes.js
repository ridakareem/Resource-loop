import express from 'express';
import { authenticate } from '../utils/common.js';
import * as c from '../controllers/mentorshipRequestController.js';

const router = express.Router();

router.use(authenticate);

router.post('/', c.createMentorshipRequest);
router.get('/', c.getSentMentorshipRequests);
router.get('/received', c.getReceivedMentorshipRequests);
router.patch('/:id/status', c.updateMentorshipRequestStatus);

export default router;
