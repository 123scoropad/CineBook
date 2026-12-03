
const express = require('express');
const router = express.Router();

const {
    getSeats,
    getSeatById,
    createSeat,
    updateSeat,
    deleteSeat
} = require('../controllers/seatController');

router.get('/', getSeats);
router.get('/:id', getSeatById);
router.post('/', createSeat);
router.put('/:id', updateSeat);
router.delete('/:id', deleteSeat);

module.exports = router;
