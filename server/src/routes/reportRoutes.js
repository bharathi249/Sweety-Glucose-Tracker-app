import { Router } from 'express';
import * as reportController from '../controllers/reportController.js';
import { authenticate } from '../middleware/auth.js';
import { validateQuery } from '../middleware/validate.js';
import {
  monthToDateQuerySchema,
  reportQuerySchema,
} from '../validators/reportValidator.js';

const router = Router();

router.use(authenticate);

router.get('/daily', validateQuery(reportQuerySchema), reportController.daily);
router.get(
  '/month-to-date',
  validateQuery(monthToDateQuerySchema),
  reportController.monthToDate
);
router.get('/monthly', validateQuery(reportQuerySchema), reportController.monthly);

export default router;
