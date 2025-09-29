import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/authRoutes.js';
import dataRoutes from './routes/dataRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { errorHandler } from './middleware/errorMiddleware.js'; 

///////////////// Configuration /////////////////
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

///////////////// Middleware /////////////////

// Security middleware: Set various HTTP headers for security
app.use(helmet());

// Allow CORS for client
const corsOptions = {
    origin: process.env.CLIENT_URL,
    credentials: true, // Allow cookies/headers to be sent
    optionsSuccessStatus: 200,
    allowedHeaders: ['Content-Type', 'Authorization'],
};
app.use(cors(corsOptions));

// Built-in body parser for JSON and URL-encoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


///////////////// Database Connection /////////////////
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB connected successfully: ${conn.connection.host}`);
    } catch (error) {
        console.error(`MongoDB connection failed: ${error.message}`);
        process.exit(1);
    }
};

///////////////// Routes /////////////////

const API_BASE = '/api/v1';
app.get(`${API_BASE}/health`, (req, res) => {
    res.status(200).json({ 
        message: 'Server is running and healthy.',
        environment: process.env.NODE_ENV
    });
});

app.use(`${API_BASE}/auth`, authRoutes);
app.use(`${API_BASE}/data`, dataRoutes);
app.use(`${API_BASE}/admin`, adminRoutes); 

// This needs to be the LAST piece of middleware
app.use(errorHandler);


///////////////// Server Start /////////////////

// Connect to DB, then start the server only if the DB connection is successful
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server listening on port ${PORT}`);
        console.log(`Local URL: http://localhost:${PORT}`);
    });
});