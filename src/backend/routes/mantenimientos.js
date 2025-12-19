const express = require('express');
const { executeQuery } = require('../config/database');
const { authenticateToken, canWrite, canRead } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Listar mantenimientos
router.get('/', canRead, async (req, res) => {
  try {
    const { page = 1, limit = 20, estado } = req.query;
    
    let whereConditions = ['1=1'];
    let params = [];

    if (estado) {
      whereConditions.push('m.estado = ?');
      params.push(estado);
    }

    const whereClause = whereConditions.join(' AND ');
    
    const countQuery = `SELECT COUNT(*) as total FROM mantenimientos m WHERE ${whereClause}`;
    const countResult = await executeQuery(countQuery, params);
    const total = countResult[0].total;

    const offset = (page - 1) * limit;
    const dataQuery = `
      SELECT 
        m.*,
        c.codigo as componente_codigo,
        c.descripcion as componente_descripcion,
        tc.nombre as tipo_componente
      FROM mantenimientos m
      JOIN componentes c ON m.componente_id = c.id
      JOIN tipos_componentes tc ON c.tipo_id = tc.id
      WHERE ${whereClause}
      ORDER BY m.fecha_programada ASC
      LIMIT ? OFFSET ?
    `;
    
    params.push(parseInt(limit), offset);
    const mantenimientos = await executeQuery(dataQuery, params);

    res.json({
      data: mantenimientos,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error obteniendo mantenimientos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Crear mantenimiento
router.post('/', canWrite, async (req, res) => {
  try {
    const {
      componente_id,
      tipo,
      fecha_programada,
      descripcion_trabajo,
      observaciones
    } = req.body;

    if (!componente_id || !tipo || !fecha_programada) {
      return res.status(400).json({ error: 'Componente, tipo y fecha son requeridos' });
    }

    const insertQuery = `
      INSERT INTO mantenimientos (
        componente_id, tipo, fecha_programada, descripcion_trabajo, 
        observaciones, usuario_id
      ) VALUES (?, ?, ?, ?, ?, ?)
    `;

    const result = await executeQuery(insertQuery, [
      componente_id, tipo, fecha_programada, descripcion_trabajo,
      observaciones, req.user.id
    ]);

    res.status(201).json({
      id: result.insertId,
      message: 'Mantenimiento programado exitosamente'
    });

  } catch (error) {
    console.error('Error creando mantenimiento:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;