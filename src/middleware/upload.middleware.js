const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure local storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|mp4|mov|avi|mp3|wav|pdf|doc|docx/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Error: File type not allowed!'));
  }
};

// Configure upload
const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: fileFilter
});

// Middleware for different file types
exports.uploadAvatar = upload.single('avatar');
exports.uploadMedia = upload.single('media');

// ==================== FIXED CLOUDINARY FOR VERSION 2.2.1 ====================
let cloudUpload = null;

// Only try to use Cloudinary if environment variables are set
if (process.env.CLOUDINARY_CLOUD_NAME && 
    process.env.CLOUDINARY_API_KEY && 
    process.env.CLOUDINARY_API_SECRET) {
  
  try {
    // For multer-storage-cloudinary@2.2.1, use this syntax:
    const cloudinary = require('cloudinary').v2;
    const CloudinaryStorage = require('multer-storage-cloudinary');
    
    // Configure Cloudinary
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET
    });
    
    // Create Cloudinary storage - Note the different syntax for v2.2.1
    const cloudStorage = CloudinaryStorage({
      cloudinary: cloudinary,
      params: {
        folder: 'corpslink',
        allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'mp4', 'mov', 'mp3', 'wav', 'pdf'],
        resource_type: 'auto'
      }
    });
    
    cloudUpload = multer({ storage: cloudStorage });
    console.log('✅ Cloudinary storage configured successfully');
    
  } catch (error) {
    console.log('⚠️ Cloudinary configuration failed, using local storage:', error.message);
    cloudUpload = upload; // Fallback to local storage
  }
} else {
  console.log('⚠️ Cloudinary environment variables not set, using local storage');
  cloudUpload = upload; // Fallback to local storage
}

exports.cloudUpload = cloudUpload;