const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const userRoutes= require('./routes/UserRoutes');

// Load environment variables from .env file
dotenv.config();

// Connect to the database
connectDB();

const app = express();

// Middleware
// Enable Cross-Origin Resource Sharing
app.use(cors());
// Enable express to parse JSON bodies in requests
app.use(express.json());

// Basic Route for testing
app.get('/', (req, res) => {
  res.send('SkillSwap API is running...');
});

// TODO: Add API routes here later
app.use('/api/users', userRoutes);
app.use('/api/skills', require('./routes/SkillRoutes'));
app.use('/api/sessions', require('./routes/SessionRoutes'));
app.use('/api/reviews', require('./routes/ReviewRoutes'));
// app.use('/api/reviews', require('./routes/reviewRoutes'));

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
