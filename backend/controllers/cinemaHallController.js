
const { poolPromise, sql } = require('../config/db');

// GET all cinema halls
const getCinemaHalls = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request().query(`
            SELECT *
            FROM CinemaHalls
            ORDER BY HallID DESC
        `);

        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET cinema hall by ID
const getCinemaHallById = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query(`
                SELECT *
                FROM CinemaHalls
                WHERE HallID = @id
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Cinema hall not found' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE cinema hall
const createCinemaHall = async (req, res) => {
    try {
        const { HallName, Capacity } = req.body;

        if (!HallName || !Number.isInteger(Number(Capacity)) || Number(Capacity) <= 0) {
            return res.status(400).json({
                message: 'HallName and a valid positive Capacity are required'
            });
        }

        const pool = await poolPromise;

        const result = await pool.request()
            .input('HallName', sql.NVarChar(100), HallName)
            .input('Capacity', sql.Int, Number(Capacity))
            .query(`
                INSERT INTO CinemaHalls (HallName, Capacity)
                OUTPUT INSERTED.*
                VALUES (@HallName, @Capacity)
            `);

        res.status(201).json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE cinema hall
const updateCinemaHall = async (req, res) => {
    try {
        const { HallName, Capacity } = req.body;

        if (!HallName || !Number.isInteger(Number(Capacity)) || Number(Capacity) <= 0) {
            return res.status(400).json({
                message: 'HallName and a valid positive Capacity are required'
            });
        }

        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('HallName', sql.NVarChar(100), HallName)
            .input('Capacity', sql.Int, Number(Capacity))
            .query(`
                UPDATE CinemaHalls
                SET HallName = @HallName,
                    Capacity = @Capacity
                OUTPUT INSERTED.*
                WHERE HallID = @id
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Cinema hall not found' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE cinema hall
const deleteCinemaHall = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query(`
                DELETE FROM CinemaHalls
                WHERE HallID = @id
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: 'Cinema hall not found' });
        }

        res.json({ message: 'Cinema hall deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getCinemaHalls,
    getCinemaHallById,
    createCinemaHall,
    updateCinemaHall,
    deleteCinemaHall
};
