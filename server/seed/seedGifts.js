const fs = require('fs');
const path = require('path');
const Gift = require('../models/Gift');

const DEFAULT_CONFIG_PATH = path.join(__dirname, '../../client/site-config.json');

const getStableSlug = (slug) => String(slug || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim();

const readSiteConfig = () => {
  const configPath = process.env.CONTENT_CONFIG_PATH || DEFAULT_CONFIG_PATH;
  const rawConfig = fs.readFileSync(configPath, 'utf8');
  return JSON.parse(rawConfig);
};

const mergeReservedNames = (gifts) => {
  const names = gifts.flatMap((gift) => (
    Array.isArray(gift.reservadoPor) ? gift.reservadoPor : []
  ));

  return [...new Set(names.map((name) => String(name).trim()).filter(Boolean))];
};

const cleanupDuplicateGifts = async (normalizedGifts) => {
  const configuredSlugs = new Set(normalizedGifts.map((gift) => gift.slug));
  const configuredStableSlugs = new Set(normalizedGifts.map((gift) => getStableSlug(gift.slug)));
  const existingGifts = await Gift.find();

  for (const normalizedGift of normalizedGifts) {
    const stableSlug = getStableSlug(normalizedGift.slug);
    const matchingGifts = existingGifts.filter(
      (gift) => getStableSlug(gift.slug) === stableSlug
    );

    if (matchingGifts.length <= 1) {
      continue;
    }

    const keeper = matchingGifts.find((gift) => gift.slug === normalizedGift.slug) || matchingGifts[0];
    const duplicateIds = matchingGifts
      .filter((gift) => gift._id.toString() !== keeper._id.toString())
      .map((gift) => gift._id);
    const reservedNames = mergeReservedNames(matchingGifts);
    const reservationState = getReservationState(reservedNames, normalizedGift.cupos);

    await Gift.updateOne(
      { _id: keeper._id },
      {
        $set: {
          ...normalizedGift,
          ...reservationState
        }
      }
    );

    await Gift.deleteMany({ _id: { $in: duplicateIds } });
    console.log(`Duplicados limpiados para ${normalizedGift.nombre}.`);
  }

  const staleDuplicates = existingGifts.filter((gift) => {
    const stableSlug = getStableSlug(gift.slug);
    return configuredStableSlugs.has(stableSlug) && !configuredSlugs.has(gift.slug);
  });

  if (staleDuplicates.length) {
    await Gift.deleteMany({ _id: { $in: staleDuplicates.map((gift) => gift._id) } });
    console.log(`${staleDuplicates.length} duplicado(s) antiguo(s) eliminado(s).`);
  }
};

const normalizeGift = (gift, index) => {
  const cupos = Number(gift.cupos) > 0 ? Number(gift.cupos) : 1;

  return {
    slug: gift.slug,
    nombre: gift.nombre,
    imagen: gift.imagen,
    descripcion: gift.descripcion || '',
    linkEjemplo: gift.linkEjemplo || '',
    cupos,
    orden: index + 1
  };
};

const getReservationState = (reservedNames, cupos) => {
  const cleanNames = Array.isArray(reservedNames)
    ? reservedNames.map((name) => String(name).trim()).filter(Boolean)
    : [];
  const reservados = cleanNames.length;

  return {
    reservadoPor: cleanNames,
    reservados,
    estado: reservados >= cupos ? 'completado' : 'disponible'
  };
};

const seedGifts = async () => {
  const config = readSiteConfig();
  const gifts = Array.isArray(config.gifts) ? config.gifts : [];

  if (!gifts.length) {
    console.warn('No hay regalos configurados en client/site-config.json.');
    return;
  }

  const normalizedGifts = gifts.map((gift, index) => normalizeGift(gift, index));

  await cleanupDuplicateGifts(normalizedGifts);

  for (const [index, normalizedGift] of normalizedGifts.entries()) {

    if (!normalizedGift.slug || !normalizedGift.nombre || !normalizedGift.imagen) {
      console.warn(`Regalo omitido por datos incompletos en posicion ${index + 1}.`);
      continue;
    }

    const existingGift = await Gift.findOne({ slug: normalizedGift.slug });

    if (!existingGift) {
      await Gift.create({
        ...normalizedGift,
        reservadoPor: [],
        reservados: 0,
        estado: 'disponible'
      });
      continue;
    }

    const reservationState = getReservationState(existingGift.reservadoPor, normalizedGift.cupos);

    await Gift.updateOne(
      { _id: existingGift._id },
      {
        $set: {
          ...normalizedGift,
          ...reservationState
        }
      }
    );
  }

  console.log('Regalos sincronizados desde client/site-config.json.');
};

module.exports = seedGifts;
