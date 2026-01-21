const { body, param, query, validationResult } = require('express-validator');

const validate = (validations) => {
  return async (req, res, next) => {
    await Promise.all(validations.map(validation => validation.run(req)));
    
    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }
    
    res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  };
};

// Registration validation
const validateRegister = validate([
  body('nyscStateCode')
    .trim()
    .matches(/^[A-Z]{2}\/\d{2}[A-Z]\/\d{4}$/)
    .withMessage('Invalid NYSC State Code format. Use: AA/00A/0000'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('batch')
    .optional()
    .isIn(['A', 'B', 'C'])
    .withMessage('Batch must be A, B, or C')
]);

// Login validation
const validateLogin = validate([
  body('nyscStateCode')
    .trim()
    .notEmpty()
    .withMessage('State code is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
]);

// Message validation
const validateMessage = validate([
  body('content')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Message too long'),
  param('chatId')
    .isInt()
    .withMessage('Invalid chat ID')
]);

// Call validation
const validateCall = validate([
  body('receiverId')
    .isInt()
    .withMessage('Invalid receiver ID'),
  body('callType')
    .isIn(['voice', 'video'])
    .withMessage('Call type must be voice or video')
]);

module.exports = {
  validateRegister,
  validateLogin,
  validateMessage,
  validateCall,
  validate
};