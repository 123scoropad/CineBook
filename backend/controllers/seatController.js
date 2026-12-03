
const { poolPromise, sql } = require('../config/db');

// GET all seats
const getSeats = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request().query(`
            SELECT *
            FROM Seats
            ORDER BY SeatID DESC
        `);

        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET seat by ID
const getSeatById = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT * FROM Seats WHERE SeatID = @id');

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Seat not found' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE seat
const createSeat = async (req, res) => {
    try {
        const { HallID, RowLabel, SeatNumber } = req.body;

        if (
            !Number.isInteger(Number(HallID)) || Number(HallID) <= 0 ||
            !RowLabel ||
            !Number.isInteger(Number(SeatNumber)) || Number(SeatNumber) <= 0
        ) {
            return res.status(400).json({
                message: 'Valid HallID, RowLabel and SeatNumber are required'
            });
        }

        const pool = await poolPromise;

        const result = await pool.request()
            .input('HallID', sql.Int, Number(HallID))
            .input('RowLabel', sql.NVarChar(10), RowLabel)
            .input('SeatNumber', sql.Int, Number(SeatNumber))
            .query(`
                INSERT INTO Seats (HallID, RowLabel, SeatNumber)
                OUTPUT INSERTED.*
                VALUES (@HallID, @RowLabel, @SeatNumber)
            `);

        res.status(201).json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE seat
const updateSeat = async (req, res) => {
    try {
        const { HallID, RowLabel, SeatNumber } = req.body;

        if (
            !Number.isInteger(Number(HallID)) || Number(HallID) <= 0 ||
            !RowLabel ||
            !Number.isInteger(Number(SeatNumber)) || Number(SeatNumber) <= 0
        ) {
            return res.status(400).json({
                message: 'Valid HallID, RowLabel and SeatNumber are required'
            });
        }

        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('HallID', sql.Int, Number(HallID))
            .input('RowLabel', sql.NVarChar(10), RowLabel)
            .input('SeatNumber', sql.Int, Number(SeatNumber))
            .query(`
                UPDATE Seats
                SET HallID = @HallID,
                    RowLabel = @RowLabel,
                    SeatNumber = @SeatNumber
                OUTPUT INSERTED.*
                WHERE SeatID = @id
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Seat not found' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE seat
const deleteSeat = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('DELETE FROM Seats WHERE SeatID = @id');

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: 'Seat not found' });
        }

        res.json({ message: 'Seat deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getSeats,
    getSeatById,
    createSeat,
    updateSeat,
    deleteSeat
};
