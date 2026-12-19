import Service from '../models/Service.js';
import Deployment from '../models/Deployment.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getServices = async (req, res, next) => {
  try {
    const { search, env, status } = req.query;
    const filter = {};

    if (search && typeof search === 'string' && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { name: regex },
        { owner: regex },
        { stack: regex },
        { description: regex },
      ];
    }

    if (env && status) {
      filter.environments = { $elemMatch: { name: env, status } };
    } else if (env) {
      filter['environments.name'] = env;
    } else if (status) {
      filter['environments.status'] = status;
    }

    const services = await Service.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: services.length, data: services });
  } catch (error) {
    next(error);
  }
};

export const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      const err = new Error('Service not found');
      err.statusCode = 404;
      return next(err);
    }
    res.status(200).json({ success: true, data: service });
  } catch (error) {
    next(error);
  }
};

export const createService = async (req, res, next) => {
  try {
    const service = await Service.create(req.body);
    res.status(201).json({ success: true, data: service });
  } catch (error) {
    next(error);
  }
};

export const updateService = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!service) {
      const err = new Error('Service not found');
      err.statusCode = 404;
      return next(err);
    }
    res.status(200).json({ success: true, data: service });
  } catch (error) {
    next(error);
  }
};

export const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      const err = new Error('Service not found');
      err.statusCode = 404;
      return next(err);
    }

    await Deployment.deleteMany({ service: service._id });
    await service.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Service and related deployments deleted',
    });
  } catch (error) {
    next(error);
  }
};
