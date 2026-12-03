
const express = require('express');
const router = express.Router();

const {
    getBookingSeats,
    getBookingSeatById,
    createBookingSeat,
    updateBookingSeat,
    deleteBookingSeat
} = require('../controllers/bookingSeatController');

router.get('/', getBookingSeats);
router.get('/:id', getBookingSeatById);
router.post('/', createBookingSeat);
router.put('/:id', updateBookingSeat);
router.delete('/:id', deleteBookingSeat);

module.exports = router;
