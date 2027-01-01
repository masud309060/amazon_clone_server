require('dotenv').config();

const mongodbUsername = process.env.MONGODB_USERNAME || '';
const mongodbPassword = process.env.MONGODB_PASSWORD || '';
const dbName = process.env.MONGODB_DB_NAME || 'amazonClone';

const mongoUri =
  mongodbUsername && mongodbPassword
    ? `mongodb+srv://${mongodbUsername}:${mongodbPassword}@cluster0.rrq7z.mongodb.net/${dbName}?retryWrites=true&w=majority`
    : '';

const rawCorsOrigin = process.env.CORS_ORIGIN || '';
const corsOrigin = rawCorsOrigin
  ? rawCorsOrigin.includes(',')
    ? rawCorsOrigin.split(',').map((o) => o.trim())
    : rawCorsOrigin
  : true;

const env = {
  port: Number(process.env.PORT) || 5000,
  corsOrigin,
  stripeApiKey: process.env.STRIPE_SECRET_KEY || process.env.STRIPE_APIKEY || '',
  dbName,
  mongoUri,
};

module.exports = env;
