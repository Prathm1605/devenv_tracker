import mongoose from 'mongoose';

const deploymentSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Service reference is required'],
    },
    environment: {
      type: String,
      enum: ['dev', 'staging', 'prod'],
      required: [true, 'Target environment is required'],
    },
    version: {
      type: String,
      required: [true, 'Deployed version is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['success', 'failed', 'rolled_back'],
      required: [true, 'Deployment status is required'],
    },
    deployedBy: {
      type: String,
      required: [true, 'deployedBy is required'],
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Deployment = mongoose.model('Deployment', deploymentSchema);

export default Deployment;
