import 'dotenv/config';
import express, { json } from 'express';
import { connect } from 'mongoose';
import cors from 'cors';


if (!process.env.JWT_SECRET) {
    console.error('FATAL ERROR: JWT_SECRET is not defined in .env file');
    process.exit(1);
}

if (!process.env.MONGO_URI) {
    console.warn('WARNING: MONGO_URI is not defined in .env file, using default localhost');
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(json());

// Database Connection
connect(process.env.MONGO_URI || 'mongodb://localhost:27017/fitness-diet-planner')
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Routes
import authRoutes from './routes/auth.js';
import dietRoutes from './routes/diet.js';
import chatRoutes from './routes/chat.js';

app.use('/api/auth', authRoutes);
app.use('/api/diet', dietRoutes);
app.use('/api/chat', chatRoutes);

app.get('/', (req, res) => {
    res.send('Fitness Diet Planner API is running');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
