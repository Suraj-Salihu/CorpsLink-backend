const cloudinary = require('cloudinary').v2;
const { createReadStream } = require('fs');
const { promisify } = require('util');
const stream = require('stream');
const pipeline = promisify(stream.pipeline);
require('dotenv').config();

// Check if Cloudinary is configured
const isCloudinaryConfigured = () => {
  return !!(process.env.CLOUDINARY_CLOUD_NAME && 
           process.env.CLOUDINARY_API_KEY && 
           process.env.CLOUDINARY_API_SECRET);
};

// Configure Cloudinary if credentials are available
const configureCloudinary = () => {
  if (!isCloudinaryConfigured()) {
    console.warn('⚠️  Cloudinary is not configured. Using local file storage.');
    console.warn('   Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env');
    return null;
  }

  try {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true
    });

    console.log('✅ Cloudinary configured successfully');
    return cloudinary;
  } catch (error) {
    console.error('❌ Failed to configure Cloudinary:', error.message);
    return null;
  }
};

// Initialize Cloudinary
const cloudinaryInstance = configureCloudinary();

/**
 * Upload a file to Cloudinary
 * @param {string|Buffer|Stream} file - File path, buffer, or stream
 * @param {Object} options - Upload options
 * @returns {Promise<Object>} - Upload result
 */
const uploadToCloudinary = async (file, options = {}) => {
  if (!cloudinaryInstance) {
    throw new Error('Cloudinary is not configured');
  }

  try {
    const uploadOptions = {
      folder: 'corpslink',
      resource_type: 'auto',
      overwrite: true,
      ...options
    };

    // Handle different file types
    if (typeof file === 'string') {
      // File path
      return await cloudinaryInstance.uploader.upload(file, uploadOptions);
    } else if (Buffer.isBuffer(file)) {
      // Buffer
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinaryInstance.uploader.upload_stream(
          uploadOptions,
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        
        uploadStream.end(file);
      });
    } else if (file.stream) {
      // Stream
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinaryInstance.uploader.upload_stream(
          uploadOptions,
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        
        file.stream.pipe(uploadStream);
      });
    } else {
      throw new Error('Unsupported file type for Cloudinary upload');
    }
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error(`Failed to upload to Cloudinary: ${error.message}`);
  }
};

/**
 * Delete a file from Cloudinary
 * @param {string} publicId - Cloudinary public ID
 * @param {Object} options - Delete options
 * @returns {Promise<Object>} - Delete result
 */
const deleteFromCloudinary = async (publicId, options = {}) => {
  if (!cloudinaryInstance) {
    throw new Error('Cloudinary is not configured');
  }

  try {
    const deleteOptions = {
      resource_type: 'image', // Default, will be overridden if needed
      ...options
    };

    return await cloudinaryInstance.uploader.destroy(publicId, deleteOptions);
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw new Error(`Failed to delete from Cloudinary: ${error.message}`);
  }
};

/**
 * Generate a Cloudinary URL with transformations
 * @param {string} publicId - Cloudinary public ID
 * @param {Object} transformations - Transformation options
 * @returns {string} - Transformed URL
 */
const getCloudinaryUrl = (publicId, transformations = {}) => {
  if (!cloudinaryInstance || !publicId) {
    return null;
  }

  const defaultTransformations = {
    quality: 'auto',
    fetch_format: 'auto',
    ...transformations
  };

  return cloudinaryInstance.url(publicId, defaultTransformations);
};

/**
 * Extract public ID from Cloudinary URL
 * @param {string} url - Cloudinary URL
 * @returns {string|null} - Public ID
 */
const extractPublicId = (url) => {
  if (!url || typeof url !== 'string') {
    return null;
  }

  // Match Cloudinary URL pattern
  const cloudinaryPattern = /\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?$/;
  const match = url.match(cloudinaryPattern);
  
  return match ? match[1] : null;
};

/**
 * Generate avatar URL using Cloudinary
 * @param {string} text - Text to display (usually initials)
 * @param {Object} options - Avatar options
 * @returns {string} - Avatar URL
 */
const generateAvatar = (text, options = {}) => {
  if (!cloudinaryInstance) {
    // Fallback to UI Avatars
    const initials = (text || 'CU').substring(0, 2).toUpperCase();
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=0B6623&color=fff&bold=true`;
  }

  const defaultOptions = {
    width: 200,
    height: 200,
    background: '#0B6623', // NYSC green
    color: 'white',
    font_family: 'Arial',
    font_size: 80,
    font_weight: 'bold'
  };

  const mergedOptions = { ...defaultOptions, ...options };

  return cloudinaryInstance.url('corpslink/avatars/default', {
    transformation: [
      {
        width: mergedOptions.width,
        height: mergedOptions.height,
        crop: 'fill',
        background: mergedOptions.background
      },
      {
        overlay: {
          font_family: mergedOptions.font_family,
          font_size: mergedOptions.font_size,
          font_weight: mergedOptions.font_weight,
          text: (text || 'CU').substring(0, 2).toUpperCase()
        },
        color: mergedOptions.color,
        gravity: 'center',
        y: 0
      }
    ]
  });
};

/**
 * Upload user avatar
 * @param {Object} file - Multer file object
 * @param {string} userId - User ID
 * @returns {Promise<Object>} - Upload result
 */
const uploadAvatar = async (file, userId) => {
  if (!cloudinaryInstance) {
    throw new Error('Cloudinary is not configured');
  }

  try {
    const result = await uploadToCloudinary(file.path || file.buffer, {
      folder: `corpslink/avatars/${userId}`,
      public_id: `avatar_${userId}`,
      transformation: [
        { width: 400, height: 400, crop: 'fill', gravity: 'face' },
        { quality: 'auto', fetch_format: 'auto' }
      ]
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      format: result.format,
      size: result.bytes,
      width: result.width,
      height: result.height
    };
  } catch (error) {
    console.error('Avatar upload error:', error);
    throw error;
  }
};

/**
 * Upload chat media
 * @param {Object} file - Multer file object
 * @param {string} chatId - Chat ID
 * @param {string} messageType - Type of media
 * @returns {Promise<Object>} - Upload result
 */
const uploadChatMedia = async (file, chatId, messageType = 'image') => {
  if (!cloudinaryInstance) {
    throw new Error('Cloudinary is not configured');
  }

  try {
    const resourceType = messageType === 'video' ? 'video' : 
                        messageType === 'voice' ? 'video' : 'image'; // Voice is treated as video for Cloudinary
    
    const options = {
      folder: `corpslink/chats/${chatId}`,
      resource_type: resourceType
    };

    // Add transformations based on media type
    if (messageType === 'image') {
      options.transformation = [
        { quality: 'auto', fetch_format: 'auto' }
      ];
    } else if (messageType === 'video') {
      options.transformation = [
        { quality: 'auto', fetch_format: 'auto' }
      ];
    }

    const result = await uploadToCloudinary(file.path || file.buffer, options);

    return {
      url: result.secure_url,
      publicId: result.public_id,
      format: result.format,
      resourceType: result.resource_type,
      size: result.bytes,
      duration: result.duration, // For videos/audio
      width: result.width,
      height: result.height
    };
  } catch (error) {
    console.error('Chat media upload error:', error);
    throw error;
  }
};

/**
 * Batch delete files from Cloudinary
 * @param {Array<string>} publicIds - Array of public IDs
 * @returns {Promise<Object>} - Delete results
 */
const batchDelete = async (publicIds) => {
  if (!cloudinaryInstance) {
    throw new Error('Cloudinary is not configured');
  }

  try {
    // Cloudinary API supports batch delete of up to 100 public IDs
    const results = [];
    
    // Split into chunks of 100
    for (let i = 0; i < publicIds.length; i += 100) {
      const chunk = publicIds.slice(i, i + 100);
      const result = await cloudinaryInstance.api.delete_resources(chunk, {
        resource_type: 'auto'
      });
      results.push(result);
    }

    return results;
  } catch (error) {
    console.error('Batch delete error:', error);
    throw error;
  }
};

/**
 * Get resource info from Cloudinary
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise<Object>} - Resource info
 */
const getResourceInfo = async (publicId) => {
  if (!cloudinaryInstance) {
    throw new Error('Cloudinary is not configured');
  }

  try {
    return await cloudinaryInstance.api.resource(publicId, {
      resource_type: 'auto'
    });
  } catch (error) {
    console.error('Get resource info error:', error);
    throw error;
  }
};

/**
 * Create Cloudinary folder
 * @param {string} folderPath - Folder path
 * @returns {Promise<Object>} - Create result
 */
const createFolder = async (folderPath) => {
  if (!cloudinaryInstance) {
    throw new Error('Cloudinary is not configured');
  }

  try {
    return await cloudinaryInstance.api.create_folder(folderPath);
  } catch (error) {
    console.error('Create folder error:', error);
    throw error;
  }
};

/**
 * List resources in a folder
 * @param {string} folderPath - Folder path
 * @param {Object} options - List options
 * @returns {Promise<Object>} - List result
 */
const listResources = async (folderPath, options = {}) => {
  if (!cloudinaryInstance) {
    throw new Error('Cloudinary is not configured');
  }

  try {
    const listOptions = {
      type: 'upload',
      prefix: folderPath,
      max_results: 100,
      ...options
    };

    return await cloudinaryInstance.api.resources(listOptions);
  } catch (error) {
    console.error('List resources error:', error);
    throw error;
  }
};

module.exports = {
  isCloudinaryConfigured,
  configureCloudinary,
  uploadToCloudinary,
  deleteFromCloudinary,
  getCloudinaryUrl,
  extractPublicId,
  generateAvatar,
  uploadAvatar,
  uploadChatMedia,
  batchDelete,
  getResourceInfo,
  createFolder,
  listResources,
  cloudinary: cloudinaryInstance
};