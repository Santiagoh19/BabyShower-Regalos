const mongoose = require('mongoose');
const Gift = require('../models/Gift');

const formatReservedMessage = (gift) => {
  const names = Array.isArray(gift.reservadoPor) && gift.reservadoPor.length
    ? gift.reservadoPor.join(', ')
    : 'otra persona';

  return `Este regalo ya fue reservado por ${names}.`;
};

const normalizeName = (name) => String(name || '').trim().replace(/\s+/g, ' ');

const getAllGifts = async (_req, res, next) => {
  try {
    const gifts = await Gift.find().sort({ orden: 1, nombre: 1 });
    res.json(gifts);
  } catch (error) {
    next(error);
  }
};

const getGiftById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'El ID del regalo no es valido.' });
    }

    const gift = await Gift.findById(id);

    if (!gift) {
      return res.status(404).json({ message: 'Regalo no encontrado.' });
    }

    return res.json(gift);
  } catch (error) {
    return next(error);
  }
};

const reserveGift = async (req, res, next) => {
  try {
    const { id } = req.params;
    const name = normalizeName(req.body.reservadoPor || req.body.nombre);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'El ID del regalo no es valido.' });
    }

    if (!name) {
      return res.status(400).json({ message: 'El nombre no puede estar vacio.' });
    }

    for (let attempt = 0; attempt < 3; attempt += 1) {
      const gift = await Gift.findById(id);

      if (!gift) {
        return res.status(404).json({ message: 'Regalo no encontrado.' });
      }

      const reservedNames = Array.isArray(gift.reservadoPor) ? gift.reservadoPor : [];
      const alreadyReservedByName = reservedNames.some(
        (reservedName) => reservedName.toLocaleLowerCase() === name.toLocaleLowerCase()
      );

      if (alreadyReservedByName) {
        return res.status(409).json({
          message: `Este regalo ya fue reservado por ${name}.`,
          gift
        });
      }

      if (gift.reservados >= gift.cupos || gift.estado === 'completado') {
        return res.status(409).json({
          message: formatReservedMessage(gift),
          gift
        });
      }

      const newReservedCount = gift.reservados + 1;
      const newStatus = newReservedCount >= gift.cupos ? 'completado' : 'disponible';

      const updatedGift = await Gift.findOneAndUpdate(
        {
          _id: id,
          reservados: gift.reservados,
          estado: gift.estado
        },
        {
          $push: { reservadoPor: name },
          $inc: { reservados: 1 },
          $set: { estado: newStatus }
        },
        { new: true, runValidators: true }
      );

      if (updatedGift) {
        return res.status(200).json({
          message: 'Regalo reservado con exito.',
          gift: updatedGift
        });
      }
    }

    const latestGift = await Gift.findById(id);
    return res.status(409).json({
      message: latestGift ? formatReservedMessage(latestGift) : 'No fue posible reservar este regalo.',
      gift: latestGift
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllGifts,
  getGiftById,
  reserveGift
};
