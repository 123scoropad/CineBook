
const { poolPromise, sql } = require('../config/db');
const bcrypt = require('bcryptjs');

// GET all users
const getUsers = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT UserID, FullName, Email, Role, CreatedAt
            FROM Users
            ORDER BY UserID DESC
        `);
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET user by ID
const getUserById = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, Number(req.params.id))
            .query(`
                SELECT UserID, FullName, Email, Role, CreatedAt
                FROM Users
                WHERE UserID = @id
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE user
const createUser = async (req, res) => {
    try {
        const { FullName, Email, Password, Role } = req.body;

        if (!FullName || !Email || !Password) {
            return res.status(400).json({
                message: 'FullName, Email and Password are required'
            });
        }

        const pool = await poolPromise;

        const existingUser = await pool.request()
            .input('Email', sql.NVarChar(255), Email)
            .query('SELECT UserID FROM Users WHERE Email = @Email');

        if (existingUser.recordset.length > 0) {
            return res.status(409).json({ message: 'Email already exists' });
        }

        const PasswordHash = await bcrypt.hash(Password, 10);

        const result = await pool.request()
            .input('FullName', sql.NVarChar(255), FullName)
            .input('Email', sql.NVarChar(255), Email)
            .input('PasswordHash', sql.NVarChar(255), PasswordHash)
            .input('Role', sql.NVarChar(50), Role || 'User')
            .query(`
                INSERT INTO Users (FullName, Email, PasswordHash, Role)
                OUTPUT INSERTED.UserID, INSERTED.FullName,
                       INSERTED.Email, INSERTED.Role, INSERTED.CreatedAt
                VALUES (@FullName, @Email, @PasswordHash, @Role)
            `);

        res.status(201).json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE user
const updateUser = async (req, res) => {
    try {
        const { FullName, Email, Password, Role } = req.body;

        if (!FullName || !Email || !Role) {
            return res.status(400).json({
                message: 'FullName, Email and Role are required'
            });
        }

        const pool = await poolPromise;

        const request = pool.request()
            .input('id', sql.Int, Number(req.params.id))
            .input('FullName', sql.NVarChar(255), FullName)
            .input('Email', sql.NVarChar(255), Email)
            .input('Role', sql.NVarChar(50), Role);

        let query = `
            UPDATE Users
            SET FullName = @FullName,
                Email = @Email,
                Role = @Role
        `;

        if (Password) {
            const PasswordHash = await bcrypt.hash(Password, 10);
            request.input('PasswordHash', sql.NVarChar(255), PasswordHash);
            query += ', PasswordHash = @PasswordHash';
        }

        query += `
            OUTPUT INSERTED.UserID, INSERTED.FullName,
                   INSERTED.Email, INSERTED.Role, INSERTED.CreatedAt
            WHERE UserID = @id
        `;

        const result = await request.query(query);

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE user
const deleteUser = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, Number(req.params.id))
            .query(`
                DELETE FROM Users
                WHERE UserID = @id
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};
