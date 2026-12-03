
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { poolPromise } = require('./config/db');
const movieRoutes = require('./routes/movieRoutes');
const cinemaHallRoutes = require('./routes/cinemaHallRoutes');
const seatRoutes = require('./routes/seatRoutes');
const showtimeRoutes = require('./routes/showtimeRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const userRoutes = require('./routes/userRoutes');
const bookingSeatRoutes = require('./routes/bookingSeatRoutes');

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

app.use('/api/booking-seats', bookingSeatRoutes);
app.use('/api/users', userRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/showtimes', showtimeRoutes);
app.use('/api/seats', seatRoutes);
app.use('/api/cinema-halls', cinemaHallRoutes);
app.use('/api/movies', movieRoutes);
app.listen(PORT, () => {
    console.log(`CineBook API running on port ${PORT}`);
});
