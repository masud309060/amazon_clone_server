require('dotenv').config();

const userName = process.env.USER_NAME || '';
const passName = process.env.PASS_NAME || '';
const dbName = process.env.DB_NAME || 'amazonClone';

const mongoUri =
  process.env.MONGODB_URI ||
  (userName && passName
    ? `mongodb+srv://${userName}:${passName}@cluster0.rrq7z.mongodb.net/${dbName}?retryWrites=true&w=majority`
    : '');

const env = {
  port: Number(process.env.PORT) || 5000,
  corsOrigin: process.env.CORS_ORIGIN || true,
  stripeApiKey: process.env.STRIPE_APIKEY || '',
  dbName,
  mongoUri,
};

module.exports = env;

