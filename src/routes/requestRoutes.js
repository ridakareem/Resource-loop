import express from 'express';
import { authenticate } from '../utils/common.js';
import * as c from '../controllers/requestController.js';

const router = express.Router();

router.use(authenticate);

router.post('/', c.createRequest);
router.get('/', c.getMyRequests);
router.get('/received', c.getReceivedRequests);
router.patch('/:id/status', c.updateRequestStatus);

export default router;
