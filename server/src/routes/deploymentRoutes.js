import { Router } from 'express';
import {
  getDeployments,
  getDeploymentById,
  createDeployment,
  updateDeployment,
  deleteDeployment,
} from '../controllers/deploymentController.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();

router.route('/').get(getDeployments).post(createDeployment);
router
  .route('/:id').get(validateObjectId('id'), getDeploymentById)
  .put(validateObjectId('id'), updateDeployment)
  .delete(validateObjectId('id'), deleteDeployment);

export default router;
