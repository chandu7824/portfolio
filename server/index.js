import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import fs from 'fs';

// The same data.json the client bundles seeds MongoDB, so edits live in one place.
const seed = JSON.parse(fs.readFileSync(new URL('../client/src/data.json', import.meta.url)));
const Portfolio = mongoose.model('Portfolio', new mongoose.Schema({}, { strict: false }));

const app = express();
app.use(cors());

app.get('/api/portfolio', async (_req, res) => {
  if (mongoose.connection.readyState !== 1) return res.json(seed);
  try { res.json((await Portfolio.findOne().lean()) || seed); } catch { res.json(seed); }
});

const port = process.env.PORT || 5000;
(async () => {
  if (process.env.MONGO_URI) {
    await mongoose.connect(process.env.MONGO_URI);
    if (!(await Portfolio.countDocuments())) await Portfolio.create(seed);
    console.log('MongoDB connected');
  } else console.log('MONGO_URI not set, serving data.json directly');
  app.listen(port, () => console.log(`API running on :${port}`));
})();
