import express from 'express';
import { authenticate } from '../utils/common.js';
import * as c from '../controllers/mentorController.js';

const router = express.Router();

router.use(authenticate);

router.post('/', c.registerMentor);
router.put('/me', c.updateMyMentorProfile);
router.get('/', c.getAllMentors);
router.get('/:id', c.getMentorById);

export default router;
