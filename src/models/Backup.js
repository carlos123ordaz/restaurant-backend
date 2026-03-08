const mongoose = require('mongoose');

const backupSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    data: {
      categories: { type: Array, default: [] },
      dishes: { type: Array, default: [] },
      dailyMenus: { type: Array, default: [] },
      dailyMenuItems: { type: Array, default: [] },
      tables: { type: Array, default: [] },
      orders: { type: Array, default: [] },
      orderItems: { type: Array, default: [] },
    },
    version: {
      type: Number,
      default: 1,
    },
    sizeInBytes: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Solo mantener los últimos 5 backups por usuario
backupSchema.statics.cleanOldBackups = async function (userId, keepCount = 5) {
  const backups = await this.find({ userId })
    .sort({ createdAt: -1 })
    .skip(keepCount)
    .select('_id');

  if (backups.length > 0) {
    const idsToDelete = backups.map((b) => b._id);
    await this.deleteMany({ _id: { $in: idsToDelete } });
  }
};

module.exports = mongoose.model('Backup', backupSchema);