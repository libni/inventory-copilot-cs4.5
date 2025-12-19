const express = require('express');
const { executeQuery } = require('../config/database');
const { authenticateToken, canRead } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// Estadísticas del dashboard
router.get('/stats', canRead, async (req, res) => {
  try {
    // Estadísticas de componentes
    const statsQuery = `
      SELECT 
        COUNT(*) as total_componentes,
        SUM(CASE WHEN estado = 'disponible' THEN 1 ELSE 0 END) as disponibles,
        SUM(CASE WHEN estado = 'en_uso' THEN 1 ELSE 0 END) as en_uso,
        SUM(CASE WHEN estado = 'mantenimiento' THEN 1 ELSE 0 END) as en_mantenimiento,
        SUM(CASE WHEN estado = 'dañado' THEN 1 ELSE 0 END) as dañados
      FROM componentes
    `;

    const obrasQuery = `
      SELECT 
        COUNT(*) as total_obras,
        SUM(CASE WHEN estado = 'activa' THEN 1 ELSE 0 END) as obras_activas
      FROM obras
    `;

    const [componenteStats] = await executeQuery(statsQuery);
    const [obraStats] = await executeQuery(obrasQuery);

    res.json({
      componentes: componenteStats,
      obras: obraStats,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Componentes por tipo
router.get('/componentes-tipo', canRead, async (req, res) => {
  try {
    const query = `
      SELECT 
        tc.nombre as tipo,
        COUNT(c.id) as cantidad,
        SUM(CASE WHEN c.estado = 'disponible' THEN 1 ELSE 0 END) as disponibles
      FROM tipos_componentes tc
      LEFT JOIN componentes c ON tc.id = c.tipo_id
      GROUP BY tc.id, tc.nombre
      ORDER BY cantidad DESC
    `;

    const data = await executeQuery(query);
    res.json(data);

  } catch (error) {
    console.error('Error obteniendo componentes por tipo:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;