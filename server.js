const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');
const Stripe = require('stripe');
const env = require('./config/env');
const PRODUCTS = require('./data/products');

const stripe = env.stripeApiKey ? new Stripe(env.stripeApiKey) : null;

// app config
const app = express();

// middleware
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());

let orderCollection = null;

async function connectDB() {
  if (!env.mongoUri) {
    console.warn('MongoDB credentials (MONGODB_USERNAME, MONGODB_PASSWORD) not set in .env; order routes will return 503.');
    return;
  }

  const client = new MongoClient(env.mongoUri);

  try {
    await client.connect();
    orderCollection = client.db(env.dbName).collection('orders');
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
  }
}

app.post('/order/details', async (req, res) => {
  if (!orderCollection) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const orderOne = req.body;
    if (!orderOne?.paymentIntentId || !Array.isArray(orderOne?.basket) || !orderOne.basket.length) {
      return res.status(400).json({ error: 'Invalid order payload' });
    }
    const result = await orderCollection.insertOne(orderOne);
    res.status(201).send(result.acknowledged);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save order' });
  }
});

app.get('/order/details', async (req, res) => {
  if (!orderCollection) {
    return res.status(503).json({ error: 'Database not connected' });
  }
  try {
    const email = req.query.email;
    if (!email) {
      return res.status(400).json({ error: 'Email query parameter is required' });
    }
    const documents = await orderCollection
      .find({ email })
      .sort({ created: -1 })
      .toArray();
    res.send(documents);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

app.post('/payments/create', async (req, res) => {
  if (!stripe) {
    return res.status(503).json({ error: 'Stripe API key not configured' });
  }
  try {
    const total = Number(req.query.total);
    if (!Number.isInteger(total) || total <= 0) {
      return res.status(400).json({ error: 'Invalid payment total' });
    }

    console.log('Payment Request Received BOOM!!! for this amount >>> ', total);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: total, // subunits of the currency
      currency: 'usd',
    });

    // OK - Created
    res.status(201).send({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Payment creation failed' });
  }
});

app.get('/products', async (req, res) => {
  try {
    res.status(200).json(PRODUCTS);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load products' });
  }
});

app.get('/products/:id', async (req, res) => {
  const product = PRODUCTS.find((item) => item.id === req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.status(200).json(product);
});

app.get('/', (req, res) => {
  res.status(200).send('hello world');
});

if (require.main === module) {
  connectDB().then(() => {
    app.listen(env.port, () => {
      console.log(`Server listening on port ${env.port}`);
    });
  });
}

module.exports = { app, connectDB };
