
const { poolPromise, sql } = require('../config/db');

// GET all booking seats
const getBookingSeats = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT *
            FROM BookingSeats
            ORDER BY BookingSeatID DESC
        `);
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET booking seat by ID
const getBookingSeatById = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, Number(req.params.id))
            .query(`
                SELECT *
                FROM BookingSeats
                WHERE BookingSeatID = @id
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Booking seat not found' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE booking seat
const createBookingSeat = async (req, res) => {
    try {
        const { BookingID, ShowtimeID, SeatID, Price } = req.body;

        if (
            !Number.isInteger(Number(BookingID)) || Number(BookingID) <= 0 ||
            !Number.isInteger(Number(ShowtimeID)) || Number(ShowtimeID) <= 0 ||
            !Number.isInteger(Number(SeatID)) || Number(SeatID) <= 0 ||
            !Number.isFinite(Number(Price)) || Number(Price) < 0
        ) {
            return res.status(400).json({
                message: 'Valid BookingID, ShowtimeID, SeatID and Price are required'
            });
        }

        const pool = await poolPromise;
        const result = await pool.request()
            .input('BookingID', sql.Int, Number(BookingID))
            .input('ShowtimeID', sql.Int, Number(ShowtimeID))
            .input('SeatID', sql.Int, Number(SeatID))
            .input('Price', sql.Decimal(10, 2), Number(Price))
            .query(`
                INSERT INTO BookingSeats
                (BookingID, ShowtimeID, SeatID, Price)
                OUTPUT INSERTED.*
                VALUES
                (@BookingID, @ShowtimeID, @SeatID, @Price)
            `);

        res.status(201).json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE booking seat
const updateBookingSeat = async (req, res) => {
    try {
        const { BookingID, ShowtimeID, SeatID, Price } = req.body;

        if (
            !Number.isInteger(Number(BookingID)) || Number(BookingID) <= 0 ||
            !Number.isInteger(Number(ShowtimeID)) || Number(ShowtimeID) <= 0 ||
            !Number.isInteger(Number(SeatID)) || Number(SeatID) <= 0 ||
            !Number.isFinite(Number(Price)) || Number(Price) < 0
        ) {
            return res.status(400).json({
                message: 'Valid BookingID, ShowtimeID, SeatID and Price are required'
            });
        }

        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, Number(req.params.id))
            .input('BookingID', sql.Int, Number(BookingID))
            .input('ShowtimeID', sql.Int, Number(ShowtimeID))
            .input('SeatID', sql.Int, Number(SeatID))
            .input('Price', sql.Decimal(10, 2), Number(Price))
            .query(`
                UPDATE BookingSeats
                SET BookingID = @BookingID,
                    ShowtimeID = @ShowtimeID,
                    SeatID = @SeatID,
                    Price = @Price
                OUTPUT INSERTED.*
                WHERE BookingSeatID = @id
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Booking seat not found' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE booking seat
const deleteBookingSeat = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, Number(req.params.id))
            .query(`
                DELETE FROM BookingSeats
                WHERE BookingSeatID = @id
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: 'Booking seat not found' });
        }

        res.json({ message: 'Booking seat deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getBookingSeats,
    getBookingSeatById,
    createBookingSeat,
    updateBookingSeat,
    deleteBookingSeat
};
