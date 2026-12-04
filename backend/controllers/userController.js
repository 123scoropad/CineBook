
const { poolPromise, sql } = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Generate JWT token
const generateToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured');
    }

    return jwt.sign(
        {
            UserID: user.UserID,
            Email: user.Email,
            Role: user.Role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '2d'
        }
    );
};

// REGISTER
const register = async (req, res) => {
    try {
        const { FullName, Email, Password } = req.body;

        if (!FullName || !Email || !Password) {
            return res.status(400).json({
                message: 'FullName, Email and Password are required'
            });
        }

        if (Password.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters'
            });
        }

        const normalizedEmail = Email.trim().toLowerCase();
        const pool = await poolPromise;

        const existingUser = await pool.request()
            .input('Email', sql.NVarChar(255), normalizedEmail)
            .query('SELECT UserID FROM Users WHERE Email = @Email');

        if (existingUser.recordset.length > 0) {
            return res.status(409).json({
                message: 'Email already exists'
            });
        }

        const PasswordHash = await bcrypt.hash(Password, 10);

        // New registrations always receive the Customer role
        const result = await pool.request()
            .input('FullName', sql.NVarChar(255), FullName.trim())
            .input('Email', sql.NVarChar(255), normalizedEmail)
            .input('PasswordHash', sql.NVarChar(255), PasswordHash)
            .input('Role', sql.NVarChar(50), 'Customer')
            .query(`
                INSERT INTO Users (FullName, Email, PasswordHash, Role)
                OUTPUT INSERTED.UserID, INSERTED.FullName,
                       INSERTED.Email, INSERTED.Role, INSERTED.CreatedAt
                VALUES (@FullName, @Email, @PasswordHash, @Role)
            `);

        const user = result.recordset[0];
        const token = generateToken(user);

        res.status(201).json({
            message: 'Registration successful',
            token,
            user
        });

    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            message: 'Registration failed'
        });
    }
};

// LOGIN
const login = async (req, res) => {
    try {
        const { Email, Password } = req.body;

        if (!Email || !Password) {
            return res.status(400).json({
                message: 'Email and Password are required'
            });
        }

        const normalizedEmail = Email.trim().toLowerCase();
        const pool = await poolPromise;

        const result = await pool.request()
            .input('Email', sql.NVarChar(255), normalizedEmail)
            .query(`
                SELECT UserID, FullName, Email, PasswordHash, Role, CreatedAt
                FROM Users
                WHERE Email = @Email
            `);

        if (result.recordset.length === 0) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const user = result.recordset[0];

        const passwordMatches = await bcrypt.compare(
            Password,
            user.PasswordHash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const token = generateToken(user);

        delete user.PasswordHash;

        res.json({
            message: 'Login successful',
            token,
            user
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            message: 'Login failed'
        });
    }
};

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
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.json(result.recordset[0]);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE user (CRUD)
const createUser = async (req, res) => {
    try {
        const { FullName, Email, Password, Role } = req.body;

        if (!FullName || !Email || !Password) {
            return res.status(400).json({
                message: 'FullName, Email and Password are required'
            });
        }

        if (!['Admin', 'Customer'].includes(Role || 'Customer')) {
            return res.status(400).json({
                message: 'Invalid user role'
            });
        }

        const pool = await poolPromise;
        const normalizedEmail = Email.trim().toLowerCase();

        const existingUser = await pool.request()
            .input('Email', sql.NVarChar(255), normalizedEmail)
            .query('SELECT UserID FROM Users WHERE Email = @Email');

        if (existingUser.recordset.length > 0) {
            return res.status(409).json({
                message: 'Email already exists'
            });
        }

        const PasswordHash = await bcrypt.hash(Password, 10);

        const result = await pool.request()
            .input('FullName', sql.NVarChar(255), FullName.trim())
            .input('Email', sql.NVarChar(255), normalizedEmail)
            .input('PasswordHash', sql.NVarChar(255), PasswordHash)
            .input('Role', sql.NVarChar(50), Role || 'Customer')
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

        if (!['Admin', 'Customer'].includes(Role)) {
            return res.status(400).json({
                message: 'Invalid user role'
            });
        }

        const pool = await poolPromise;

        const request = pool.request()
            .input('id', sql.Int, Number(req.params.id))
            .input('FullName', sql.NVarChar(255), FullName)
            .input('Email', sql.NVarChar(255), Email.trim().toLowerCase())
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
            return res.status(404).json({
                message: 'User not found'
            });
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
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.json({
            message: 'User deleted successfully'
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    register,
    login,
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};
