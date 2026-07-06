const express = require('express');
const {
  getAllGifts,
  getGiftById,
  reserveGift
} = require('../controllers/giftController');

const router = express.Router();

router.get('/', getAllGifts);
router.get('/:id', getGiftById);
router.post('/reservar/:id', reserveGift);

module.exports = router;
