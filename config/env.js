require('dotenv').config();

const userName = process.env.USER_NAME || '';
const passName = process.env.PASS_NAME || '';
const dbName = process.env.DB_NAME || 'amazonClone';

const mongoUri =
  process.env.MONGODB_URI ||
  (userName && passName
    ? `mongodb+srv://${userName}:${passName}@cluster0.rrq7z.mongodb.net/${dbName}?retryWrites=true&w=majority`
    : '');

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

