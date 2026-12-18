import mongoose from 'mongoose';

const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const value = req.params[paramName];
  if (!mongoose.isValidObjectId(value)) {
    const err = new Error(`Invalid ${paramName}: ${value}`);
    err.statusCode = 400;
    return next(err);
  }
  return next();
};

export default validateObjectId;
