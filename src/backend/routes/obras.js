const express = require('express');
const { executeQuery } = require('../config/database');
const { authenticateToken, canWrite, canRead } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Listar obras
router.get('/', canRead, async (req, res) => {
  try {
    const { page = 1, limit = 20, estado } = req.query;
    
    let whereConditions = ['1=1'];
    let params = [];

    if (estado) {
      whereConditions.push('estado = ?');
      params.push(estado);
    }

    const whereClause = whereConditions.join(' AND ');
    
    const countQuery = `SELECT COUNT(*) as total FROM obras WHERE ${whereClause}`;
    const countResult = await executeQuery(countQuery, params);
    const total = countResult[0].total;

    const offset = (page - 1) * limit;
    const dataQuery = `
      SELECT * FROM obras 
      WHERE ${whereClause}
      ORDER BY fecha_inicio DESC
      LIMIT ? OFFSET ?
    `;
    
    params.push(parseInt(limit), offset);
    const obras = await executeQuery(dataQuery, params);

    res.json({
      data: obras,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error obteniendo obras:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Crear obra
router.post('/', canWrite, async (req, res) => {
  try {
    const {
      codigo,
      nombre,
      cliente,
      direccion,
      responsable_obra,
      fecha_inicio,
      fecha_fin_estimada,
      presupuesto
    } = req.body;

    if (!codigo || !nombre) {
      return res.status(400).json({ error: 'Código y nombre son requeridos' });
    }

    const insertQuery = `
      INSERT INTO obras (
        codigo, nombre, cliente, direccion, responsable_obra, 
        fecha_inicio, fecha_fin_estimada, presupuesto
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const result = await executeQuery(insertQuery, [
      codigo, nombre, cliente, direccion, responsable_obra,
      fecha_inicio, fecha_fin_estimada, presupuesto
    ]);

    res.status(201).json({
      id: result.insertId,
      codigo,
      message: 'Obra creada exitosamente'
    });

  } catch (error) {
    console.error('Error creando obra:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;