import React, { useEffect, useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, CircularProgress,
} from '@mui/material';
import {
  Inventory as InventoryIcon, Build as BuildIcon, Construction as ConstructionIcon,
} from '@mui/icons-material';
import api from '../services/api';

interface Stats {
  componentes: {
    total_componentes: number;
    disponibles: number;
    en_uso: number;
    en_mantenimiento: number;
    dañados: number;
  };
  obras: {
    total_obras: number;
    obras_activas: number;
  };
}

function StatCard({ title, value, icon, color }: {
  title: string; value: number; icon: React.ReactNode; color: string;
}) {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography color="textSecondary" gutterBottom variant="h6">{title}</Typography>
            <Typography variant="h4" sx={{ color }}>{value}</Typography>
          </Box>
          <Box sx={{ color, fontSize: 40 }}>{icon}</Box>
        </Box>
      </CardContent>
    </Card>
  );
}

function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
        // Datos de ejemplo para desarrollo
        setStats({
          componentes: { total_componentes: 150, disponibles: 120, en_uso: 25, en_mantenimiento: 3, dañados: 2 },
          obras: { total_obras: 8, obras_activas: 3 }
        });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Dashboard</Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Componentes" value={stats?.componentes?.total_componentes || 0} icon={<InventoryIcon />} color="#1976d2" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Disponibles" value={stats?.componentes?.disponibles || 0} icon={<InventoryIcon />} color="#2e7d32" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="En Uso" value={stats?.componentes?.en_uso || 0} icon={<BuildIcon />} color="#ed6c02" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Obras Activas" value={stats?.obras?.obras_activas || 0} icon={<ConstructionIcon />} color="#9c27b0" />
        </Grid>
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>Resumen del Estado</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Estado de Componentes</Typography>
                <Typography>En Mantenimiento: {stats?.componentes?.en_mantenimiento || 0}</Typography>
                <Typography>Dañados: {stats?.componentes?.dañados || 0}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}

export default Dashboard;