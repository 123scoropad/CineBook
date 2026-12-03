
const express = require('express');
const router = express.Router();

const {
    getCinemaHalls,
    getCinemaHallById,
    createCinemaHall,
    updateCinemaHall,
    deleteCinemaHall
} = require('../controllers/cinemaHallController');

router.get('/', getCinemaHalls);
router.get('/:id', getCinemaHallById);
router.post('/', createCinemaHall);
router.put('/:id', updateCinemaHall);
router.delete('/:id', deleteCinemaHall);

module.exports = router;
