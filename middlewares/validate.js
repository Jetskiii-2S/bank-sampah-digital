const { validationResult } = require('express-validator');
const { AppError } = require('./errorHandler');

const validate = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const details = result.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));
    return next(new AppError(422, 'Validasi input gagal', details));
  }
  return next();
};

module.exports = validate;
