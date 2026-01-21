const { body } = require('express-validator');

exports.registerValidator = [
  body('nyscStateCode')
    .trim()
    .matches(/^[A-Z]{2}\/\d{2}[A-Z]\/\d{4}$/)
    .withMessage('Invalid NYSC State Code format. Use: AA/00A/0000'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  
  body('batch')
    .optional()
    .isIn(['A', 'B', 'C'])
    .withMessage('Batch must be A, B, or C'),
  
  body('displayName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Display name must be between 2 and 100 characters')
];

exports.loginValidator = [
  body('nyscStateCode')
    .trim()
    .notEmpty()
    .withMessage('NYSC State Code is required'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

exports.messageValidator = [
  body('content')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Message too long (max 5000 characters)'),
  
  body('messageType')
    .optional()
    .isIn(['text', 'image', 'video', 'voice', 'document'])
    .withMessage('Invalid message type'),
  
  body('chatId')
    .notEmpty()
    .isInt()
    .withMessage('Valid chat ID is required')
];

exports.callValidator = [
  body('receiverId')
    .notEmpty()
    .isInt()
    .withMessage('Valid receiver ID is required'),
  
  body('callType')
    .notEmpty()
    .isIn(['voice', 'video'])
    .withMessage('Call type must be voice or video'),
  
  body('sdpOffer')
    .optional()
    .isString()
    .withMessage('SDP offer must be a string')
];

exports.profileValidator = [
  body('displayName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Display name must be between 2 and 100 characters'),
  
  body('batch')
    .optional()
    .isIn(['A', 'B', 'C'])
    .withMessage('Batch must be A, B, or C')
];