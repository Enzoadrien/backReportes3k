const Report = require('../models/Report');

exports.getReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('id_usuario', 'nombre correo')
      .populate('id_empresa', 'nombre')
      .lean();
    res.json(reports);
  } catch {
    res.status(500).json({ message: 'Error al obtener reportes' });
  }
};

exports.getReportById = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('id_usuario', 'nombre correo')
      .populate('id_empresa', 'nombre')
      .lean();
    if (!report) return res.status(404).json({ message: 'Reporte no encontrado' });
    res.json(report);
  } catch {
    res.status(500).json({ message: 'Error al obtener reporte' });
  }
};

exports.createReport = async (req, res) => {
  try {
    const report = await Report.create(req.body);
    res.status(201).json(report);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al crear reporte' });
  }
};

exports.updateReport = async (req, res) => {
  try {
    const report = await Report.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!report) return res.status(404).json({ message: 'Reporte no encontrado' });
    res.json(report);
  } catch {
    res.status(500).json({ message: 'Error al actualizar reporte' });
  }
};

exports.deleteReport = async (req, res) => {
  try {
    const report = await Report.findByIdAndDelete(req.params.id);
    if (!report) return res.status(404).json({ message: 'Reporte no encontrado' });
    res.json({ message: 'Reporte eliminado' });
  } catch {
    res.status(500).json({ message: 'Error al eliminar reporte' });
  }
};
