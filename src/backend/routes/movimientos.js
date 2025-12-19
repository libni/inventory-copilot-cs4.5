const express = require('express');
const { executeQuery } = require('../config/database');
const { authenticateToken, canWrite, canRead } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Registrar movimiento
router.post('/', canWrite, async (req, res) => {
  try {
    const {
      componente_id,
      obra_id,
      tipo,
      fecha_devolucion_programada,
      observaciones
    } = req.body;

    if (!componente_id || !tipo) {
      return res.status(400).json({ error: 'Componente y tipo de movimiento son requeridos' });
    }

    // Validar que el componente existe
    const componente = await executeQuery(
      'SELECT estado FROM componentes WHERE id = ?',
      [componente_id]
    );

    if (componente.length === 0) {
      return res.status(404).json({ error: 'Componente no encontrado' });
    }

    // Registrar movimiento
    const insertQuery = `
      INSERT INTO movimientos (
        componente_id, obra_id, tipo, fecha_devolucion_programada,
        usuario_id, observaciones
      ) VALUES (?, ?, ?, ?, ?, ?)
    `;

    const result = await executeQuery(insertQuery, [
      componente_id, obra_id, tipo, fecha_devolucion_programada,
      req.user.id, observaciones
    ]);

    // Actualizar estado del componente
    let nuevoEstado = componente[0].estado;
    if (tipo === 'salida') {
      nuevoEstado = 'en_uso';
    } else if (tipo === 'devolucion') {
      nuevoEstado = 'disponible';
    }

    await executeQuery(
      'UPDATE componentes SET estado = ? WHERE id = ?',
      [nuevoEstado, componente_id]
    );

    res.status(201).json({
      id: result.insertId,
      message: 'Movimiento registrado exitosamente'
    });

  } catch (error) {
    console.error('Error registrando movimiento:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Historial de movimientos
router.get('/:componente_id/historial', canRead, async (req, res) => {
  try {
    const { componente_id } = req.params;

    const query = `
      SELECT 
        m.*,
        o.nombre as obra_nombre,
        u.nombre_completo as usuario_nombre
      FROM movimientos m
      LEFT JOIN obras o ON m.obra_id = o.id
      LEFT JOIN usuarios u ON m.usuario_id = u.id
      WHERE m.componente_id = ?
      ORDER BY m.fecha_movimiento DESC
    `;

    const movimientos = await executeQuery(query, [componente_id]);
    res.json(movimientos);

  } catch (error) {
    console.error('Error obteniendo historial:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;