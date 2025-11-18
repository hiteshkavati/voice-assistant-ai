// server/index.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env file
dotenv.config();

const gptRoutes = require('./routes/gptRoutes');
const iotRoutes = require('./routes/iotRoutes');

const app = express();
const PORT = process.env.PORT || 5050;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/gpt', gptRoutes);
app.use('/api/iot', iotRoutes);

// Default test route
app.get('/', (req, res) => {
  res.send('🎙️ AI Voice Assistant Backend is Running...');
});

// 🔐 Environment key test route (for debugging only)
app.get('/api/test-env', (req, res) => {
  const openaiStatus = process.env.OPENAI_API_KEY ? '✅ Loaded' : '❌ Missing';
  res.status(200).json({ openaiKeyStatus: openaiStatus });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
