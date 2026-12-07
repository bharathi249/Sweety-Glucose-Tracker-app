import { Router } from 'express';
import * as readingController from '../controllers/readingController.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import {
  createReadingSchema,
  readingQuerySchema,
  updateReadingSchema,
} from '../validators/readingValidator.js';

const router = Router();

router.use(authenticate);

router.post('/', validateBody(createReadingSchema), readingController.create);
router.get('/', validateQuery(readingQuerySchema), readingController.list);
router.get('/:id', readingController.getOne);
router.put('/:id', validateBody(updateReadingSchema), readingController.update);
router.delete('/:id', readingController.remove);

export default router;
