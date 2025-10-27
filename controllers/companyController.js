    const Company = require('../models/Company');

    exports.getCompanies = async (req, res) => {
    try {
        const companies = await Company.find().lean();
        res.json(companies);
    } catch {
        res.status(500).json({ message: 'Error al obtener empresas' });
    }
    };

    exports.getCompanyById = async (req, res) => {
    try {
        const company = await Company.findById(req.params.id).lean();
        if (!company) return res.status(404).json({ message: 'Empresa no encontrada' });
        res.json(company);
    } catch {
        res.status(500).json({ message: 'Error al obtener empresa' });
    }
    };

    exports.createCompany = async (req, res) => {
    try {
        const company = await Company.create(req.body);
        res.status(201).json(company);
    } catch {
        res.status(500).json({ message: 'Error al crear empresa' });
    }
    };

    exports.updateCompany = async (req, res) => {
    try {
        const company = await Company.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!company) return res.status(404).json({ message: 'Empresa no encontrada' });
        res.json(company);
    } catch {
        res.status(500).json({ message: 'Error al actualizar empresa' });
    }
    };

    exports.deleteCompany = async (req, res) => {
    try {
        const company = await Company.findByIdAndDelete(req.params.id);
        if (!company) return res.status(404).json({ message: 'Empresa no encontrada' });
        res.json({ message: 'Empresa eliminada' });
    } catch {
        res.status(500).json({ message: 'Error al eliminar empresa' });
    }
    };
