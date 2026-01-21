README.md
markdown
# CorpsLink Backend

NYSC-inspired chat application backend with real-time messaging, voice/video calling, and file sharing capabilities.

## 🚀 Features

- **Authentication**: JWT-based authentication with NYSC State Codes
- **Real-time Chat**: Socket.IO for instant messaging
- **Voice/Video Calls**: WebRTC-based calling infrastructure
- **File Uploads**: Support for images, videos, voice notes, and documents
- **Database**: PostgreSQL with Sequelize ORM
- **Notifications**: Email and in-app notifications
- **Security**: Helmet, CORS, rate limiting
- **Docker**: Complete Docker setup for easy deployment

## 📁 Project Structure
corpslink-backend/
├── src/
│ ├── config/ # Configuration files
│ ├── controllers/ # Route controllers
│ ├── middleware/ # Custom middleware
│ ├── models/ # Database models
│ ├── routes/ # API routes
│ ├── services/ # Business logic services
│ ├── utils/ # Utility functions
│ ├── app.js # Express app setup
│ └── server.js # Server entry point
├── uploads/ # File uploads directory
├── logs/ # Application logs
├── .env # Environment variables
├── docker-compose.yml # Docker orchestration
├── Dockerfile # Docker configuration
└── package.json # Dependencies

text

## 🛠️ Tech Stack

- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Real-time**: Socket.IO
- **Authentication**: JWT, bcryptjs
- **File Uploads**: Multer, Cloudinary
- **Email**: Nodemailer
- **Validation**: Express-validator
- **Logging**: Winston
- **Containerization**: Docker

## 🚀 Quick Start

### Prerequisites
- Node.js v18 or higher
- PostgreSQL v15 or higher
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/corpslink-backend.git
cd corpslink-backend
Install dependencies

bash
npm install
Set up environment variables

bash
cp .env.example .env
# Edit .env with your configuration
Set up PostgreSQL database

bash
# Create database manually
sudo -u postgres psql
CREATE DATABASE corpslink_db;
CREATE USER corpslink_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE corpslink_db TO corpslink_user;
\q
Initialize database

bash
npm run db:create
Start the development server

bash
npm run dev
The server will start at http://localhost:5000

🐳 Docker Setup
Using Docker Compose (Recommended)
Build and start containers

bash
docker-compose up --build
Access the application

Backend API: http://localhost:5000

PostgreSQL: localhost:5432

Redis: localhost:6379

Stop containers

bash
docker-compose down
Manual Docker Setup
Build Docker image

bash
docker build -t corpslink-backend .
Run container

bash
docker run -p 5000:5000 --env-file .env corpslink-backend
📡 API Documentation
Base URL
text
http://localhost:5000/api
Authentication Endpoints
Method	Endpoint	Description	Auth Required
POST	/auth/register	Register new user	No
POST	/auth/login	Login user	No
GET	/auth/profile	Get user profile	Yes
PUT	/auth/profile	Update profile	Yes
POST	/auth/logout	Logout user	Yes
Chat Endpoints
Method	Endpoint	Description	Auth Required
GET	/chats	Get all chats	Yes
POST	/chats/start	Start new chat	Yes
GET	/chats/:chatId/messages	Get chat messages	Yes
POST	/chats/:chatId/messages	Send message	Yes
Call Endpoints
Method	Endpoint	Description	Auth Required
POST	/calls/initiate	Initiate call	Yes
POST	/calls/answer	Answer call	Yes
POST	/calls/end	End call	Yes
GET	/calls/history	Get call history	Yes
User Endpoints
Method	Endpoint	Description	Auth Required
GET	/users/search	Search users	Yes
GET	/users/state-code/:stateCode	Get user by state code	Yes
GET	/users/contacts	Get user contacts	Yes
POST	/users/contacts	Add contact	Yes
🔧 Environment Variables
Create a .env file in the root directory:

env
# Server
PORT=5000
NODE_ENV=development
HOST=0.0.0.0

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=corpslink_db
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:3000

# File Uploads
MAX_FILE_SIZE=52428800
UPLOAD_PATH=./uploads

# Email (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

# Cloudinary (Optional)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Redis (Optional)
REDIS_URL=redis://localhost:6379

# Socket.IO
SOCKET_PORT=5001
📊 Database Schema
Users Table
Stores user information including NYSC State Code, password hash, and profile details.

Chats Table
Manages chat sessions between users (both 1:1 and group chats).

Messages Table
Stores all chat messages with metadata (read status, timestamps).

Calls Table
Tracks voice and video call sessions with duration and status.

Contacts Table
Manages user contact lists and blocking functionality.

Media Table
Stores uploaded files metadata (images, videos, documents).

🔒 Authentication Flow
Registration: User provides NYSC State Code and password

Validation: State code format (AA/00A/0000) and password strength

Hashing: Password is hashed using bcrypt

Token Generation: JWT token issued upon successful registration/login

Verification: All protected routes verify JWT token

📱 Real-time Features
Socket.IO Events
Event	Description	Data
connection	User connects	User ID
disconnect	User disconnects	User ID
join_chat	Join chat room	Chat ID
leave_chat	Leave chat room	Chat ID
typing	Typing indicator	{chatId, isTyping}
new_message	New message	Message object
message_read	Message read receipt	{messageId, readerId}
incoming_call	Incoming call notification	Call details
call_answered	Call answered	{callId, sdpAnswer}
call_ended	Call ended	Call ID
user_online	User online status	User ID
user_offline	User offline status	User ID
🧪 Testing
Run tests
bash
npm test
Test specific file
bash
npm test -- src/controllers/auth.controller.test.js
Test coverage
bash
npm test -- --coverage
📈 Monitoring & Logging
Log Files
logs/error.log - Error logs

logs/combined.log - All logs

Health Check
bash
GET /health
Response:

json
{
  "status": "OK",
  "timestamp": "2024-01-10T10:30:00.000Z",
  "service": "CorpsLink Backend",
  "version": "1.0.0",
  "uptime": "10m 30s"
}
🚢 Deployment
Railway.app (Recommended)
Push code to GitHub

Connect repository to Railway

Add environment variables

Deploy

Render.com
Create new Web Service

Connect GitHub repository

Add PostgreSQL database

Set environment variables

Deploy

Manual Deployment
Build the application

bash
npm run build
Set up PM2

bash
npm install -g pm2
pm2 start src/server.js --name corpslink-backend
pm2 save
pm2 startup
🔐 Security Best Practices
Environment Variables: Never commit sensitive data

Input Validation: Validate all user inputs

Password Hashing: Use bcrypt with salt rounds

HTTPS: Always use HTTPS in production

CORS: Configure CORS appropriately

Rate Limiting: Implement rate limiting

SQL Injection: Use parameterized queries

XSS Protection: Sanitize user inputs

🤝 Contributing
Fork the repository

Create a feature branch

Commit your changes

Push to the branch

Open a Pull Request

📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

⚠️ Disclaimer
CorpsLink is not an official NYSC application. This is an independent platform created for corps members to connect and communicate.

🆘 Support
For support, email: support@corpslink.ng or create an issue in the GitHub repository.

🙏 Acknowledgments
NYSC (National Youth Service Corps) for inspiration

All open-source libraries used in this project

Contributors and testers

Made with ❤️ for Nigerian Corps Members

text

## **3. `src/config/cloudinary.js`**
```javascript
const cloudinary = require('cloudinary').v2;
require('dotenv').config();

// Configure Cloudinary
const configureCloudinary = () => {
  if (!process.env.CLOUDINARY_CLOUD_NAME || 
      !process.env.CLOUDINARY_API_KEY || 
      !process.env.CLOUDINARY_API_SECRET) {
    console.warn('⚠️  Cloudinary configuration missing. File uploads will be stored locally.');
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

// Upload file to Cloudinary
const uploadToCloudinary = async (file, options = {}) => {
  const cloudinaryInstance = configureCloudinary();
  
  if (!cloudinaryInstance) {
    throw new Error('Cloudinary not configured');
  }
  
  try {
    const uploadOptions = {
      folder: 'corpslink',
      resource_type: 'auto',
      ...options
    };
    
    // If file is buffer
    if (file.buffer) {
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinaryInstance.uploader.upload_stream(
          uploadOptions,
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        
        uploadStream.end(file.buffer);
      });
    }
    
    // If file is path
    if (file.path) {
      return await cloudinaryInstance.uploader.upload(file.path, uploadOptions);
    }
    
    throw new Error('Invalid file format for Cloudinary upload');
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw error;
  }
};

// Delete file from Cloudinary
const deleteFromCloudinary = async (publicId) => {
  const cloudinaryInstance = configureCloudinary();
  
  if (!cloudinaryInstance) {
    throw new Error('Cloudinary not configured');
  }
  
  try {
    return await cloudinaryInstance.uploader.destroy(publicId);
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw error;
  }
};

// Get Cloudinary URL with transformations
const getCloudinaryUrl = (publicId, transformations = {}) => {
  const cloudinaryInstance = configureCloudinary();
  
  if (!cloudinaryInstance || !publicId) {
    return null;
  }
  
  const defaultTransformations = {
    quality: 'auto',
    fetch_format: 'auto'
  };
  
  const mergedTransformations = {
    ...defaultTransformations,
    ...transformations
  };
  
  return cloudinaryInstance.url(publicId, mergedTransformations);
};

// Extract public ID from Cloudinary URL
const extractPublicId = (url) => {
  if (!url || !url.includes('cloudinary.com')) {
    return null;
  }
  
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?$/);
  return match ? match[1] : null;
};

// Generate avatar URL using Cloudinary
const generateAvatar = (text, options = {}) => {
  const cloudinaryInstance = configureCloudinary();
  
  if (!cloudinaryInstance) {
    // Fallback to UI Avatars if Cloudinary not configured
    const initials = text.substring(0, 2).toUpperCase();
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=0B6623&color=fff`;
  }
  
  const defaultOptions = {
    width: 200,
    height: 200,
    background: 'rgb(11,102,35)',
    color: 'white',
    font_weight: 'bold',
    font_size: 80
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
          font_family: 'Arial',
          font_size: mergedOptions.font_size,
          font_weight: mergedOptions.font_weight,
          text: text.substring(0, 2).toUpperCase()
        },
        color: mergedOptions.color,
        gravity: 'center',
        y: 0
      }
    ]
  });
};

module.exports = {
  configureCloudinary,
  uploadToCloudinary,
  deleteFromCloudinary,
  getCloudinaryUrl,
  extractPublicId,
  generateAvatar,
  cloudinary
};