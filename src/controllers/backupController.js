const Backup = require('../models/Backup');

// POST /api/backup/upload
const uploadBackup = async (req, res) => {
  try {
    const { data } = req.body;

    if (!data) {
      return res.status(400).json({
        success: false,
        message: 'No se proporcionaron datos para el backup.',
      });
    }

    // Validar que el objeto data tenga las tablas esperadas
    const requiredTables = [
      'categories',
      'dishes',
      'dailyMenus',
      'dailyMenuItems',
      'tables',
      'orders',
      'orderItems',
    ];

    const missingTables = requiredTables.filter(
      (table) => !data.hasOwnProperty(table)
    );

    if (missingTables.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Faltan las siguientes tablas en el backup: ${missingTables.join(', ')}`,
      });
    }

    // Calcular tamaño aproximado
    const sizeInBytes = Buffer.byteLength(JSON.stringify(data), 'utf8');

    // Obtener la versión más reciente
    const lastBackup = await Backup.findOne({ userId: req.user.id })
      .sort({ version: -1 })
      .select('version');

    const newVersion = lastBackup ? lastBackup.version + 1 : 1;

    // Crear el backup
    const backup = await Backup.create({
      userId: req.user.id,
      data,
      version: newVersion,
      sizeInBytes,
    });

    // Limpiar backups antiguos (mantener solo los últimos 5)
    await Backup.cleanOldBackups(req.user.id, 5);

    res.status(201).json({
      success: true,
      message: 'Backup creado exitosamente.',
      data: {
        backupId: backup._id,
        version: backup.version,
        sizeInBytes: backup.sizeInBytes,
        createdAt: backup.createdAt,
      },
    });
  } catch (error) {
    console.error('Error al crear backup:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear el backup.',
    });
  }
};

// GET /api/backup/download
const downloadBackup = async (req, res) => {
  try {
    // Obtener el backup más reciente del usuario
    const backup = await Backup.findOne({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .select('-__v');

    if (!backup) {
      return res.status(404).json({
        success: false,
        message: 'No se encontraron backups para este usuario.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Backup descargado exitosamente.',
      data: {
        backupId: backup._id,
        version: backup.version,
        sizeInBytes: backup.sizeInBytes,
        createdAt: backup.createdAt,
        backup: backup.data,
      },
    });
  } catch (error) {
    console.error('Error al descargar backup:', error);
    res.status(500).json({
      success: false,
      message: 'Error al descargar el backup.',
    });
  }
};

// GET /api/backup/list
const listBackups = async (req, res) => {
  try {
    const backups = await Backup.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .select('version sizeInBytes createdAt');

    res.status(200).json({
      success: true,
      data: {
        count: backups.length,
        backups,
      },
    });
  } catch (error) {
    console.error('Error al listar backups:', error);
    res.status(500).json({
      success: false,
      message: 'Error al listar los backups.',
    });
  }
};

// DELETE /api/backup/:id
const deleteBackup = async (req, res) => {
  try {
    const backup = await Backup.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!backup) {
      return res.status(404).json({
        success: false,
        message: 'Backup no encontrado.',
      });
    }

    await backup.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Backup eliminado exitosamente.',
    });
  } catch (error) {
    console.error('Error al eliminar backup:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar el backup.',
    });
  }
};

module.exports = {
  uploadBackup,
  downloadBackup,
  listBackups,
  deleteBackup,
};