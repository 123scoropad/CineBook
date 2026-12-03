
const { poolPromise, sql } = require('../config/db');


// GET all active movies
const getMovies = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request().query(`
            SELECT *
            FROM Movies
            WHERE IsActive = 1
            ORDER BY MovieID DESC
        `);

        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET movie by ID
const getMovieById = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT * FROM Movies WHERE MovieID = @id');

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Movie not found' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE movie
const createMovie = async (req, res) => {
    try {
        const { Title, Description, Genre, Duration, ReleaseDate, PosterURL, Rating } = req.body;

        if (!Title || !Duration || Number(Duration) <= 0) {
            return res.status(400).json({
                message: 'Title and a valid Duration are required'
            });
        }

        const pool = await poolPromise;

        const result = await pool.request()
            .input('Title', sql.NVarChar(150), Title)
            .input('Description', sql.NVarChar(sql.MAX), Description || null)
            .input('Genre', sql.NVarChar(50), Genre || null)
            .input('Duration', sql.Int, Duration)
            .input('ReleaseDate', sql.Date, ReleaseDate || null)
            .input('PosterURL', sql.NVarChar(500), PosterURL || null)
            .input('Rating', sql.Decimal(3, 1), Rating ?? null)
            .query(`
                INSERT INTO Movies
                (Title, Description, Genre, Duration, ReleaseDate, PosterURL, Rating)
                OUTPUT INSERTED.*
                VALUES
                (@Title, @Description, @Genre, @Duration, @ReleaseDate, @PosterURL, @Rating)
            `);

        res.status(201).json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE movie
const updateMovie = async (req, res) => {
    try {
        const { Title, Description, Genre, Duration, ReleaseDate, PosterURL, Rating, IsActive } = req.body;

        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('Title', sql.NVarChar(150), Title)
            .input('Description', sql.NVarChar(sql.MAX), Description || null)
            .input('Genre', sql.NVarChar(50), Genre || null)
            .input('Duration', sql.Int, Duration)
            .input('ReleaseDate', sql.Date, ReleaseDate || null)
            .input('PosterURL', sql.NVarChar(500), PosterURL || null)
            .input('Rating', sql.Decimal(3, 1), Rating ?? null)
            .input('IsActive', sql.Bit, IsActive ?? true)
            .query(`
                UPDATE Movies
                SET Title = @Title,
                    Description = @Description,
                    Genre = @Genre,
                    Duration = @Duration,
                    ReleaseDate = @ReleaseDate,
                    PosterURL = @PosterURL,
                    Rating = @Rating,
                    IsActive = @IsActive
                OUTPUT INSERTED.*
                WHERE MovieID = @id
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Movie not found' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE movie
const deleteMovie = async (req, res) => {
    try {
        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query(`
                UPDATE Movies
                SET IsActive = 0
                WHERE MovieID = @id AND IsActive = 1
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: 'Movie not found or already inactive' });
        }

        res.json({ message: 'Movie deactivated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getMovies,
    getMovieById,
    createMovie,
    updateMovie,
    deleteMovie
};
