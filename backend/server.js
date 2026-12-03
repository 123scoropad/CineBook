
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { poolPromise } = require('./config/db');
const movieRoutes = require('./routes/movieRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Test backend
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        application: 'CineBook API',
        message: 'Backend is running!'
    });
});

// Test database connection
app.get('/api/db-test', async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request().query(
            'SELECT DB_NAME() AS databaseName'
        );

        res.json({
            status: 'connected',
            database: result.recordset[0].databaseName
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});


const PORT = process.env.PORT || 3005;

app.use('/api/movies', movieRoutes);
app.listen(PORT, () => {
    console.log(`CineBook API running on port ${PORT}`);
});
