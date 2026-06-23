#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('\n🔍 College ERP - Production Setup Verification\n');

const checks = [];
let hasErrors = false;

// Check 1: Environment file exists
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  checks.push({ name: 'Environment file', status: '✅', message: '.env file found' });
  
  // Check environment variables
  require('dotenv').config();
  
  const requiredVars = ['MONGO_URI', 'JWT_SECRET', 'PORT', 'NODE_ENV'];
  const missingVars = requiredVars.filter(v => !process.env[v]);
  
  if (missingVars.length > 0) {
    checks.push({ name: 'Environment variables', status: '❌', message: `Missing: ${missingVars.join(', ')}` });
    hasErrors = true;
  } else {
    checks.push({ name: 'Environment variables', status: '✅', message: 'All required variables present' });
  }
  
  // Check JWT secret strength
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    checks.push({ name: 'JWT Secret strength', status: '⚠️', message: 'JWT secret should be at least 32 characters' });
  } else if (process.env.JWT_SECRET) {
    checks.push({ name: 'JWT Secret strength', status: '✅', message: 'JWT secret is strong' });
  }
  
  // Check if using default/weak secrets
  const weakSecrets = ['gamified_env_super_secret_key_2024', 'secret', 'password', '123456'];
  if (weakSecrets.some(weak => process.env.JWT_SECRET?.includes(weak))) {
    checks.push({ name: 'JWT Secret security', status: '❌', message: 'Using weak/default JWT secret!' });
    hasErrors = true;
  } else if (process.env.JWT_SECRET) {
    checks.push({ name: 'JWT Secret security', status: '✅', message: 'JWT secret appears secure' });
  }
  
} else {
  checks.push({ name: 'Environment file', status: '❌', message: '.env file not found' });
  hasErrors = true;
}

// Check 2: Dependencies installed
const nodeModulesPath = path.join(__dirname, 'node_modules');
if (fs.existsSync(nodeModulesPath)) {
  checks.push({ name: 'Dependencies', status: '✅', message: 'node_modules found' });
} else {
  checks.push({ name: 'Dependencies', status: '❌', message: 'Run npm install' });
  hasErrors = true;
}

// Check 3: Required packages
const packageJson = require('./package.json');
const requiredPackages = ['express', 'mongoose', 'jsonwebtoken', 'bcryptjs', 'helmet', 'express-rate-limit', 'validator'];
const missingPackages = requiredPackages.filter(pkg => !packageJson.dependencies[pkg]);
if (missingPackages.length > 0) {
  checks.push({ name: 'Required packages', status: '❌', message: `Missing: ${missingPackages.join(', ')}` });
  hasErrors = true;
} else {
  checks.push({ name: 'Required packages', status: '✅', message: 'All security packages installed' });
}

// Check 4: Logs directory
const logsPath = path.join(__dirname, 'logs');
if (!fs.existsSync(logsPath)) {
  fs.mkdirSync(logsPath, { recursive: true });
  checks.push({ name: 'Logs directory', status: '✅', message: 'Created logs directory' });
} else {
  checks.push({ name: 'Logs directory', status: '✅', message: 'Logs directory exists' });
}

// Check 5: Uploads directory
const uploadsPath = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
  checks.push({ name: 'Uploads directory', status: '✅', message: 'Created uploads directory' });
} else {
  checks.push({ name: 'Uploads directory', status: '✅', message: 'Uploads directory exists' });
}

// Check 6: Production mode
if (process.env.NODE_ENV === 'production') {
  checks.push({ name: 'Environment mode', status: '✅', message: 'Running in production mode' });
} else {
  checks.push({ name: 'Environment mode', status: '⚠️', message: `Running in ${process.env.NODE_ENV || 'development'} mode` });
}

// Display results
console.log('Setup Verification Results:\n');
checks.forEach(check => {
  console.log(`${check.status} ${check.name}: ${check.message}`);
});

console.log('\n' + '='.repeat(60) + '\n');

if (hasErrors) {
  console.log('❌ Setup has critical issues. Please fix the errors above.\n');
  
  console.log('Quick fixes:');
  console.log('1. Generate secure JWT secret:');
  console.log('   node -e "console.log(require(\'crypto\').randomBytes(64).toString(\'hex\'))"');
  console.log('\n2. Update .env file with the generated secret');
  console.log('\n3. Run: npm install\n');
  
  process.exit(1);
} else {
  console.log('✅ Production setup verification passed!\n');
  
  console.log('Next steps:');
  console.log('1. Ensure MongoDB is running');
  console.log('2. Create admin account via API:');
  console.log('   POST http://localhost:5000/api/auth/register');
  console.log('   Body: { "name": "Admin", "email": "admin@college.edu", "password": "secure_password" }');
  console.log('\n3. Start the server:');
  console.log('   npm start\n');
  
  // Generate a secure JWT secret suggestion if needed
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.log('💡 Suggested JWT Secret (copy to .env):');
    console.log('JWT_SECRET=' + crypto.randomBytes(64).toString('hex'));
    console.log('');
  }
}
