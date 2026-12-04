
const { poolPromise, sql } = require('../config/db');

// GET all bookings
const getBookings = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request().query(`
            SELECT *
            FROM Bookings
            ORDER BY BookingID DESC
        `);

        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET booking by ID
const getBookingById = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT * FROM Bookings WHERE BookingID = @id');

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE booking
const createBooking = async (req, res) => {
    try {
        const { UserID, ShowtimeID, Status, TotalPrice } = req.body;

        if (
            !Number.isInteger(Number(UserID)) || Number(UserID) <= 0 ||
            !Number.isInteger(Number(ShowtimeID)) || Number(ShowtimeID) <= 0 ||
            !Status ||
            !Number.isFinite(Number(TotalPrice)) || Number(TotalPrice) < 0
        ) {
            return res.status(400).json({
                message: 'Valid UserID, ShowtimeID, Status and TotalPrice are required'
            });
        }

        const pool = await poolPromise;

        const result = await pool.request()
            .input('UserID', sql.Int, Number(UserID))
            .input('ShowtimeID', sql.Int, Number(ShowtimeID))
            .input('Status', sql.NVarChar(50), Status)
            .input('TotalPrice', sql.Decimal(10, 2), Number(TotalPrice))
            .query(`
                INSERT INTO Bookings
                (UserID, ShowtimeID, BookingDate, Status, TotalPrice)
                OUTPUT INSERTED.*
                VALUES
                (@UserID, @ShowtimeID, SYSDATETIME(), @Status, @TotalPrice)
            `);

        res.status(201).json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// UPDATE booking
const updateBooking = async (req, res) => {
    const transaction = new sql.Transaction(await poolPromise);

    try {
        const { UserID, ShowtimeID, Status, TotalPrice } = req.body;

        if (
            !Number.isInteger(Number(UserID)) || Number(UserID) <= 0 ||
            !Number.isInteger(Number(ShowtimeID)) || Number(ShowtimeID) <= 0 ||
            !Status ||
            !Number.isFinite(Number(TotalPrice)) || Number(TotalPrice) < 0
        ) {
            return res.status(400).json({
                message: 'Valid UserID, ShowtimeID, Status and TotalPrice are required'
            });
        }

        await transaction.begin();

        const request = new sql.Request(transaction);

        const result = await request
            .input('id', sql.Int, req.params.id)
            .input('UserID', sql.Int, Number(UserID))
            .input('ShowtimeID', sql.Int, Number(ShowtimeID))
            .input('Status', sql.NVarChar(50), Status)
            .input('TotalPrice', sql.Decimal(10, 2), Number(TotalPrice))
            .query(`
                UPDATE Bookings
                SET UserID = @UserID,
                    ShowtimeID = @ShowtimeID,
                    Status = @Status,
                    TotalPrice = @TotalPrice
                OUTPUT INSERTED.*
                WHERE BookingID = @id
            `);

        if (result.recordset.length === 0) {
            await transaction.rollback();
            return res.status(404).json({ message: 'Booking not found' });
        }

        if (Status.toLowerCase() === 'cancelled') {
            await new sql.Request(transaction)
                .input('id', sql.Int, req.params.id)
                .query(`
                    DELETE FROM BookingSeats
                    WHERE BookingID = @id
                `);
        }

        await transaction.commit();

        res.json(result.recordset[0]);

    } catch (error) {
        if (transaction._aborted !== true) {
            try {
                await transaction.rollback();
            } catch (rollbackError) {
                console.error(rollbackError);
            }
        }

        res.status(500).json({ message: error.message });
    }
};


// DELETE booking
const deleteBooking = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query(`
                DELETE FROM Bookings
                WHERE BookingID = @id
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        res.json({ message: 'Booking deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getBookings,
    getBookingById,
    createBooking,
    updateBooking,
    deleteBooking
};
