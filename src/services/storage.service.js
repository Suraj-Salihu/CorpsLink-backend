const fs = require('fs').promises;
const path = require('path');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary if available
if (process.env.CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

class StorageService {
  constructor() {
    this.uploadPath = process.env.UPLOAD_PATH || './uploads';
    this.ensureUploadDir();
  }
  
  async ensureUploadDir() {
    try {
      await fs.access(this.uploadPath);
    } catch {
      await fs.mkdir(this.uploadPath, { recursive: true });
    }
  }
  
  // Local file storage
  async storeLocal(file) {
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}${path.extname(file.originalname)}`;
    const filePath = path.join(this.uploadPath, fileName);
    
    await fs.writeFile(filePath, file.buffer);
    
    return {
      url: `/uploads/${fileName}`,
      path: filePath,
      fileName: file.originalname,
      size: file.size,
      mimetype: file.mimetype
    };
  }
  
  // Cloudinary storage
  async storeCloudinary(file) {
    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      throw new Error('Cloudinary not configured');
    }
    
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'corpslink',
      resource_type: 'auto'
    });
    
    return {
      url: result.secure_url,
      publicId: result.public_id,
      format: result.format,
      size: result.bytes,
      width: result.width,
      height: result.height
    };
  }
  
  // Delete local file
  async deleteLocal(filePath) {
    try {
      await fs.unlink(filePath);
      return true;
    } catch (error) {
      console.error('Error deleting local file:', error);
      return false;
    }
  }
  
  // Delete cloudinary file
  async deleteCloudinary(publicId) {
    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      throw new Error('Cloudinary not configured');
    }
    
    try {
      await cloudinary.uploader.destroy(publicId);
      return true;
    } catch (error) {
      console.error('Error deleting cloudinary file:', error);
      return false;
    }
  }
  
  // Get file info
  async getFileInfo(filePath) {
    try {
      const stats = await fs.stat(filePath);
      return {
        exists: true,
        size: stats.size,
        modified: stats.mtime,
        created: stats.ctime
      };
    } catch {
      return { exists: false };
    }
  }
  
  // Clean up old files (cron job)
  async cleanupOldFiles(maxAgeDays = 30) {
    try {
      const files = await fs.readdir(this.uploadPath);
      const cutoff = Date.now() - (maxAgeDays * 24 * 60 * 60 * 1000);
      
      for (const file of files) {
        const filePath = path.join(this.uploadPath, file);
        const stats = await fs.stat(filePath);
        
        if (stats.mtimeMs < cutoff) {
          await fs.unlink(filePath);
          console.log(`Deleted old file: ${file}`);
        }
      }
      
      return { deleted: files.length };
    } catch (error) {
      console.error('Error cleaning up files:', error);
      throw error;
    }
  }
}

module.exports = new StorageService();