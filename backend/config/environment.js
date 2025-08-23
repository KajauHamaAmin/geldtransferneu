module.exports = {
    PORT: process.env.PORT || 3000,
    MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/geldtransfer',
    JWT_SECRET: process.env.JWT_SECRET || 'geldtransfer_super_secret_key_2024',
    ADMIN_USERNAME: process.env.ADMIN_USERNAME || 'admin',
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '1234',
    BCRYPT_ROUNDS: process.env.BCRYPT_ROUNDS || 12
};
