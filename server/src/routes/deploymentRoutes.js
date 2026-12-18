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
  .route('/:id')
  .all(validateObjectId('id'))
  .get(getDeploymentById)
  .put(updateDeployment)
  .delete(deleteDeployment);

export default router;
