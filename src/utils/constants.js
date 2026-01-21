module.exports = {
  // NYSC Colors
  COLORS: {
    PRIMARY_GREEN: '#0B6623',
    KHAKI_BEIGE: '#C2B280',
    DARK_KHAKI: '#8B7D3A',
    OFF_WHITE: '#F7F6F2',
    TEXT_DARK: '#2E2E2E',
    TEXT_MUTED: '#6B6B6B'
  },
  
  // User status
  USER_STATUS: {
    ONLINE: 'online',
    OFFLINE: 'offline',
    AWAY: 'away',
    BUSY: 'busy'
  },
  
  // Message types
  MESSAGE_TYPES: {
    TEXT: 'text',
    IMAGE: 'image',
    VIDEO: 'video',
    VOICE: 'voice',
    DOCUMENT: 'document',
    LOCATION: 'location'
  },
  
  // Call types
  CALL_TYPES: {
    VOICE: 'voice',
    VIDEO: 'video'
  },
  
  // Call status
  CALL_STATUS: {
    INITIATED: 'initiated',
    RINGING: 'ringing',
    ANSWERED: 'answered',
    MISSED: 'missed',
    ENDED: 'ended',
    REJECTED: 'rejected'
  },
  
  // Chat types
  CHAT_TYPES: {
    PRIVATE: 'private',
    GROUP: 'group'
  },
  
  // File upload limits (in bytes)
  FILE_LIMITS: {
    AVATAR: 5 * 1024 * 1024, // 5MB
    IMAGE: 10 * 1024 * 1024, // 10MB
    VIDEO: 50 * 1024 * 1024, // 50MB
    VOICE: 10 * 1024 * 1024, // 10MB
    DOCUMENT: 20 * 1024 * 1024 // 20MB
  },
  
  // Allowed file types
  ALLOWED_FILE_TYPES: {
    IMAGE: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    VIDEO: ['video/mp4', 'video/mov', 'video/avi', 'video/webm'],
    VOICE: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/m4a'],
    DOCUMENT: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
  },
  
  // Batch information
  BATCHES: ['A', 'B', 'C'],
  
  // State codes (example Nigerian states)
  STATES: [
    'AB', 'AD', 'AK', 'AN', 'BA', 'BY', 'BE', 'BO', 'CR', 'DE',
    'EB', 'ED', 'EK', 'EN', 'FC', 'GO', 'IM', 'JI', 'KD', 'KN',
    'KT', 'KE', 'KO', 'KW', 'LA', 'NA', 'NI', 'OG', 'ON', 'OS',
    'OY', 'PL', 'RI', 'SO', 'TA', 'YO', 'ZA'
  ],
  
  // Pagination defaults
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 50,
    MAX_LIMIT: 100
  },
  
  // JWT
  JWT: {
    EXPIRY: '7d',
    ALGORITHM: 'HS256'
  },
  
  // Socket events
  SOCKET_EVENTS: {
    CONNECTION: 'connection',
    DISCONNECT: 'disconnect',
    JOIN_CHAT: 'join_chat',
    LEAVE_CHAT: 'leave_chat',
    TYPING: 'typing',
    NEW_MESSAGE: 'new_message',
    MESSAGE_DELETED: 'message_deleted',
    MESSAGE_READ: 'message_read',
    INCOMING_CALL: 'incoming_call',
    CALL_ANSWERED: 'call_answered',
    CALL_ENDED: 'call_ended',
    CALL_ICE_CANDIDATE: 'call_ice_candidate',
    USER_ONLINE: 'user_online',
    USER_OFFLINE: 'user_offline',
    NOTIFICATION: 'notification'
  }
};