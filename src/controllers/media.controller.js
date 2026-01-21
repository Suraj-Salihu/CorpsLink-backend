const Media = require('../models/Media');
const Chat = require('../models/Chat');
const User = require('../models/User');

// Get chat media
exports.getChatMedia = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { type } = req.query; // 'image', 'video', 'document', 'voice'
    
    const where = { chatId };
    if (type) {
      where.fileType = type;
    }
    
    const media = await Media.findAll({
      where,
      include: [{
        model: User,
        attributes: ['id', 'displayName']
      }],
      order: [['uploadedAt', 'DESC']]
    });
    
    res.json({
      success: true,
      media
    });
    
  } catch (error) {
    console.error('Get chat media error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get user media
exports.getUserMedia = async (req, res) => {
  try {
    const media = await Media.findAll({
      where: { userId: req.userId },
      order: [['uploadedAt', 'DESC']],
      limit: 100
    });
    
    res.json({
      success: true,
      media
    });
    
  } catch (error) {
    console.error('Get user media error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Delete media
exports.deleteMedia = async (req, res) => {
  try {
    const { mediaId } = req.params;
    
    const media = await Media.findByPk(mediaId);
    
    if (!media) {
      return res.status(404).json({
        success: false,
        message: 'Media not found'
      });
    }
    
    // Check if user owns the media
    if (media.userId !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own media'
      });
    }
    
    // Delete from database
    await media.destroy();
    
    // TODO: Delete actual file from storage
    
    res.json({
      success: true,
      message: 'Media deleted successfully'
    });
    
  } catch (error) {
    console.error('Delete media error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Upload media
exports.uploadMedia = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }
    
    const { chatId, description } = req.body;
    
    // Determine file type
    let fileType = 'document';
    const imageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const videoTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/webm'];
    const audioTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg'];
    
    if (imageTypes.includes(req.file.mimetype)) {
      fileType = 'image';
    } else if (videoTypes.includes(req.file.mimetype)) {
      fileType = 'video';
    } else if (audioTypes.includes(req.file.mimetype)) {
      fileType = 'voice';
    }
    
    const media = await Media.create({
      userId: req.userId,
      chatId: chatId || null,
      fileUrl: `/uploads/${req.file.filename}`,
      fileType,
      fileName: req.file.originalname,
      fileSize: req.file.size
    });
    
    res.status(201).json({
      success: true,
      message: 'Media uploaded successfully',
      media
    });
    
  } catch (error) {
    console.error('Upload media error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};