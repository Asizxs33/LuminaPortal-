import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import {mountApi} from './api-router';

dotenv.config({path: '.env.local', quiet: true});
dotenv.config({quiet: true});

const app = express();
const PORT = process.env.PORT || 3001;

process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION:', err);
});
process.on('unhandledRejection', (reason, promise) => {
    console.error('UNHANDLED REJECTION:', reason);
});

app.use(cors({ origin: '*', credentials: false }));
app.use(express.json({limit: '10mb'}));

// Health check
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// Routes
mountApi(app);

app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`✅ API server running on http://0.0.0.0:${PORT} (accessible from phone at http://172.20.10.2:${PORT})`);
});
