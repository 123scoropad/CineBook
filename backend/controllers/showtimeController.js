
const { poolPromise, sql } = require('../config/db');

// GET all active showtimes
const getShowtimes = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request().query(`
            SELECT *
            FROM Showtimes
            WHERE IsActive = 1
            ORDER BY StartTime ASC
        `);

        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET showtime by ID
const getShowtimeById = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT * FROM Showtimes WHERE ShowtimeID = @id');

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Showtime not found' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE showtime
const createShowtime = async (req, res) => {
    try {
        const { MovieID, HallID, StartTime, TicketPrice } = req.body;

        if (
            !Number.isInteger(Number(MovieID)) || Number(MovieID) <= 0 ||
            !Number.isInteger(Number(HallID)) || Number(HallID) <= 0 ||
            !StartTime ||
            !Number.isFinite(Number(TicketPrice)) || Number(TicketPrice) <= 0
        ) {
            return res.status(400).json({
                message: 'Valid MovieID, HallID, StartTime and TicketPrice are required'
            });
        }

        const pool = await poolPromise;

        const result = await pool.request()
            .input('MovieID', sql.Int, Number(MovieID))
            .input('HallID', sql.Int, Number(HallID))
            .input('StartTime', sql.DateTime, new Date(StartTime))
            .input('TicketPrice', sql.Decimal(10, 2), Number(TicketPrice))
            .query(`
                INSERT INTO Showtimes
                (MovieID, HallID, StartTime, TicketPrice, IsActive)
                OUTPUT INSERTED.*
                VALUES
                (@MovieID, @HallID, @StartTime, @TicketPrice, 1)
            `);

        res.status(201).json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE showtime
const updateShowtime = async (req, res) => {
    try {
        const { MovieID, HallID, StartTime, TicketPrice, IsActive } = req.body;

        if (
            !Number.isInteger(Number(MovieID)) || Number(MovieID) <= 0 ||
            !Number.isInteger(Number(HallID)) || Number(HallID) <= 0 ||
            !StartTime ||
            !Number.isFinite(Number(TicketPrice)) || Number(TicketPrice) <= 0
        ) {
            return res.status(400).json({
                message: 'Valid MovieID, HallID, StartTime and TicketPrice are required'
            });
        }

        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('MovieID', sql.Int, Number(MovieID))
            .input('HallID', sql.Int, Number(HallID))
            .input('StartTime', sql.DateTime, new Date(StartTime))
            .input('TicketPrice', sql.Decimal(10, 2), Number(TicketPrice))
            .input('IsActive', sql.Bit, IsActive ?? true)
            .query(`
                UPDATE Showtimes
                SET MovieID = @MovieID,
                    HallID = @HallID,
                    StartTime = @StartTime,
                    TicketPrice = @TicketPrice,
                    IsActive = @IsActive
                OUTPUT INSERTED.*
                WHERE ShowtimeID = @id
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Showtime not found' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE showtime (soft delete)
const deleteShowtime = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query(`
                UPDATE Showtimes
                SET IsActive = 0
                WHERE ShowtimeID = @id AND IsActive = 1
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Showtime not found or already inactive'
            });
        }

        res.json({ message: 'Showtime deactivated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getShowtimes,
    getShowtimeById,
    createShowtime,
    updateShowtime,
    deleteShowtime
};
