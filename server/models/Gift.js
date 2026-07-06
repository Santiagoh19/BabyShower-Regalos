const mongoose = require('mongoose');

const giftSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true
    },
    nombre: {
      type: String,
      required: true,
      trim: true
    },
    imagen: {
      type: String,
      required: true,
      trim: true
    },
    descripcion: {
      type: String,
      default: '',
      trim: true
    },
    linkEjemplo: {
      type: String,
      default: '',
      trim: true
    },
    estado: {
      type: String,
      enum: ['disponible', 'completado'],
      default: 'disponible'
    },
    reservadoPor: {
      type: [String],
      default: []
    },
    cupos: {
      type: Number,
      default: 1,
      min: 1
    },
    reservados: {
      type: Number,
      default: 0,
      min: 0
    },
    orden: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

giftSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  }
});

module.exports = mongoose.model('Gift', giftSchema);
