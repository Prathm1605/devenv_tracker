import mongoose from 'mongoose';

const environmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      enum: ['dev', 'staging', 'prod'],
      required: [true, 'Environment name is required'],
    },
    version: {
      type: String,
      trim: true,
      default: 'v0.1.0',
    },
    status: {
      type: String,
      enum: ['healthy', 'degraded', 'down'],
      default: 'healthy',
    },
    url: {
      type: String,
      trim: true,
      default: '',
    },
    lastDeployedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false }
);

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      unique: true,
      trim: true,
    },
    repoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    owner: {
      type: String,
      required: [true, 'Service owner is required'],
      trim: true,
    },
    stack: {
      type: String,
      required: [true, 'Tech stack is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    environments: {
      type: [environmentSchema],
      default: () => [
        { name: 'dev' },
        { name: 'staging' },
        { name: 'prod' },
      ],
    },
  },
  {
    timestamps: true,
  }
);

const Service = mongoose.model('Service', serviceSchema);

export default Service;
