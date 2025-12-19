const express = require('express');
const { executeQuery } = require('../config/database');
const { authenticateToken, canWrite, canRead } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Listar componentes
router.get('/', canRead, async (req, res) => {
  try {
    const { page = 1, limit = 20, estado, search } = req.query;
    
    let whereConditions = ['1=1'];
    let params = [];

    if (estado) {
      whereConditions.push('c.estado = ?');
      params.push(estado);
    }

    if (search) {
      whereConditions.push('(c.codigo LIKE ? OR c.descripcion LIKE ?)');
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }

    const whereClause = whereConditions.join(' AND ');
    
    const countQuery = `SELECT COUNT(*) as total FROM componentes c WHERE ${whereClause}`;
    const countResult = await executeQuery(countQuery, params);
    const total = countResult[0].total;

    const offset = (page - 1) * limit;
    const dataQuery = `
      SELECT c.*, tc.nombre as tipo_nombre, u.nombre as ubicacion_nombre
      FROM componentes c
      JOIN tipos_componentes tc ON c.tipo_id = tc.id
      LEFT JOIN ubicaciones u ON c.ubicacion_id = u.id
      WHERE ${whereClause}
      ORDER BY c.created_at DESC
      LIMIT ? OFFSET ?
    `;
    
    params.push(parseInt(limit), offset);
    const componentes = await executeQuery(dataQuery, params);

    res.json({
      data: componentes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error obteniendo componentes:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Crear componente
router.post('/', canWrite, async (req, res) => {
  try {
    const { codigo, tipo_id, descripcion, fabricante, precio_compra, ubicacion_id } = req.body;

    if (!codigo || !tipo_id) {
      return res.status(400).json({ error: 'Código y tipo son requeridos' });
    }

    const insertQuery = `
      INSERT INTO componentes (codigo, tipo_id, descripcion, fabricante, precio_compra, ubicacion_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const result = await executeQuery(insertQuery, [codigo, tipo_id, descripcion, fabricante, precio_compra, ubicacion_id]);

    res.status(201).json({
      id: result.insertId,
      codigo,
      message: 'Componente creado exitosamente'
    });

  } catch (error) {
    console.error('Error creando componente:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;