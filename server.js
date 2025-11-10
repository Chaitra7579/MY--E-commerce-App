import { config } from 'dotenv';
config();
import http from 'http';
import app from './app.js';
import { connectToDatabase } from './config/db.js';
import { seedProductsIfEmpty } from './seed/seedProducts.js';

const port = process.env.PORT || 5000;
const server = http.createServer(app);

async function start() {
  await connectToDatabase();
  await seedProductsIfEmpty();
  server.listen(port, () => {
    console.log(`API server running on http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});


