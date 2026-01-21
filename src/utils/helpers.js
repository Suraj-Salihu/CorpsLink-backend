// Format NYSC state code
exports.formatStateCode = (input) => {
  if (!input) return '';
  
  let formatted = input.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  
  if (formatted.length > 2) {
    formatted = formatted.substring(0, 2) + '/' + formatted.substring(2);
  }
  if (formatted.length > 5) {
    formatted = formatted.substring(0, 5) + '/' + formatted.substring(5);
  }
  if (formatted.length > 10) {
    formatted = formatted.substring(0, 10);
  }
  
  return formatted;
};

// Validate NYSC state code
exports.validateStateCode = (code) => {
  const regex = /^[A-Z]{2}\/\d{2}[A-Z]\/\d{4}$/;
  return regex.test(code);
};

// Generate random avatar URL
exports.generateAvatarUrl = (name, color = '0B6623') => {
  const initials = name.substring(0, 2).toUpperCase();
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=${color}&color=fff&bold=true`;
};

// Format date for display
exports.formatDate = (date, format = 'relative') => {
  const now = new Date();
  const inputDate = new Date(date);
  const diffMs = now - inputDate;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (format === 'relative') {
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return inputDate.toLocaleDateString();
  }
  
  return inputDate.toLocaleString();
};

// Generate batch badge color
exports.getBatchColor = (batch) => {
  const colors = {
    'A': '#10B981', // Green
    'B': '#3B82F6', // Blue
    'C': '#8B5CF6'  // Purple
  };
  return colors[batch] || '#6B7280'; // Gray default
};

// Sanitize user input
exports.sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/[<>]/g, '') // Remove HTML tags
    .trim()
    .substring(0, 5000); // Limit length
};

// Generate message ID
exports.generateMessageId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Calculate file size in human readable format
exports.formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Delay helper
exports.delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Generate password reset token
exports.generateResetToken = () => {
  return require('crypto').randomBytes(32).toString('hex');
};