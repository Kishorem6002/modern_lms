const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const logError = (error, context = {}) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    message: error.message,
    stack: error.stack,
    context,
  };

  const logFile = path.join(logDir, `error-${new Date().toISOString().split('T')[0]}.log`);
  fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');

  if (process.env.NODE_ENV !== 'production') {
    console.error('Error logged:', logEntry);
  }
};

const logInfo = (message, data = {}) => {
  const timestamp = new Date().toISOString();
  const logEntry = { timestamp, level: 'INFO', message, data };
  
  const logFile = path.join(logDir, `info-${new Date().toISOString().split('T')[0]}.log`);
  fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');
};

module.exports = { logError, logInfo };
