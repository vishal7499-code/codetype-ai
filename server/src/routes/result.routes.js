import { Router } from 'express';
import { addResult, myResults, mySummary } from '../controllers/result.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.post('/', addResult);
router.get('/me', myResults);
router.get('/summary', mySummary);

export default router;
