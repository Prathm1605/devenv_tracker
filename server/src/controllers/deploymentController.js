import mongoose from 'mongoose';
import Deployment from '../models/Deployment.js';
import Service from '../models/Service.js';

const DEPLOYMENT_TO_ENV_STATUS = {
  success: 'healthy',
  rolled_back: 'degraded',
  failed: 'down',
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getDeployments = async (req, res, next) => {
  try {
    const { search, env, status, serviceId } = req.query;
    const filter = {};

    if (search && typeof search === 'string' && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { version: regex },
        { deployedBy: regex },
        { notes: regex },
      ];
    }

    if (env) {
      filter.environment = env;
    }

    if (status) {
      filter.status = status;
    }

    if (serviceId) {
      if (!mongoose.isValidObjectId(serviceId)) {
        const err = new Error(`Invalid serviceId: ${serviceId}`);
        err.statusCode = 400;
        return next(err);
      }
      filter.service = serviceId;
    }

    const deployments = await Deployment.find(filter)
      .populate('service', 'name owner stack')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: deployments.length,
      data: deployments,
    });
  } catch (error) {
    next(error);
  }
};

export const getDeploymentById = async (req, res, next) => {
  try {
    const deployment = await Deployment.findById(req.params.id).populate(
      'service',
      'name owner stack'
    );
    if (!deployment) {
      const err = new Error('Deployment not found');
      err.statusCode = 404;
      return next(err);
    }
    res.status(200).json({ success: true, data: deployment });
  } catch (error) {
    next(error);
  }
};

export const createDeployment = async (req, res, next) => {
  try {
    const { service: serviceId, environment, version, status } = req.body;

    if (!serviceId) {
      const err = new Error('Service reference is required');
      err.statusCode = 400;
      return next(err);
    }

    if (!mongoose.isValidObjectId(serviceId)) {
      const err = new Error(`Invalid service ID: ${serviceId}`);
      err.statusCode = 400;
      return next(err);
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      const err = new Error('Referenced service not found');
      err.statusCode = 404;
      return next(err);
    }

    const deployment = await Deployment.create(req.body);

    const mappedEnvStatus = DEPLOYMENT_TO_ENV_STATUS[status] || 'healthy';
    const deployedAt = deployment.createdAt || new Date();

    const envEntry = service.environments.find(
      (item) => item.name === environment
    );
    if (envEntry) {
      envEntry.version = version;
      envEntry.status = mappedEnvStatus;
      envEntry.lastDeployedAt = deployedAt;
    } else {
      service.environments.push({
        name: environment,
        version,
        status: mappedEnvStatus,
        lastDeployedAt: deployedAt,
      });
    }

    await service.save();

    const populatedDeployment = await Deployment.findById(
      deployment._id
    ).populate('service', 'name owner stack');

    res.status(201).json({ success: true, data: populatedDeployment });
  } catch (error) {
    next(error);
  }
};

export const updateDeployment = async (req, res, next) => {
  try {
    const deployment = await Deployment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('service', 'name owner stack');

    if (!deployment) {
      const err = new Error('Deployment not found');
      err.statusCode = 404;
      return next(err);
    }

    res.status(200).json({ success: true, data: deployment });
  } catch (error) {
    next(error);
  }
};

export const deleteDeployment = async (req, res, next) => {
  try {
    const deployment = await Deployment.findById(req.params.id);
    if (!deployment) {
      const err = new Error('Deployment not found');
      err.statusCode = 404;
      return next(err);
    }

    await deployment.deleteOne();
    res.status(200).json({
      success: true,
      message: 'Deployment deleted',
    });
  } catch (error) {
    next(error);
  }
};
