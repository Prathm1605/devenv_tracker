import { Router } from 'express';
import {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} from '../controllers/serviceController.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();

router.route('/').get(getServices).post(createService);
router
  .route('/:id').get(validateObjectId('id'), getServiceById)
  .put(validateObjectId('id'), updateService)
  .delete(validateObjectId('id'), deleteService);

export default router;
