module.exports = {
    // Server Configuration
    PORT: process.env.PORT || 3000,
    NODE_ENV: process.env.NODE_ENV || 'development',
    
    // MongoDB Configuration
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/geldtransfer',
    
    // JWT Configuration
    JWT_SECRET: process.env.JWT_SECRET || 'geldtransfer_super_secret_key_2024',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
    
    // Admin Configuration
    ADMIN_USERNAME: process.env.ADMIN_USERNAME || 'admin',
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '1234',
    
    // Security Configuration
    BCRYPT_ROUNDS: parseInt(process.env.BCRYPT_ROUNDS) || 12
};
