# API Documentation - Sistema de Inventario de Andamios

## Base URL
```
http://localhost:3000/api/v1
```

## Autenticación
Todas las rutas (excepto login) requieren token JWT en el header:
```
Authorization: Bearer <token>
```

## Endpoints Principales

### Autenticación
```http
POST /auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "password"
}

Response:
{
  "token": "jwt-token",
  "user": {
    "id": 1,
    "username": "admin",
    "rol": "admin",
    "nombre_completo": "Administrador"
  }
}
```

### Componentes
```http
# Listar componentes
GET /componentes?page=1&limit=20&estado=disponible&tipo_id=1

# Obtener componente específico
GET /componentes/:id

# Crear componente
POST /componentes
{
  "codigo": "TUB001",
  "tipo_id": 1,
  "descripcion": "Tubo vertical 2m",
  "fabricante": "Acme Corp",
  "precio_compra": 150.00,
  "ubicacion_id": 1
}

# Actualizar componente
PUT /componentes/:id

# Eliminar componente (soft delete)
DELETE /componentes/:id
```

### Obras
```http
# Listar obras
GET /obras?estado=activa

# Crear obra
POST /obras
{
  "codigo": "OBRA2025001",
  "nombre": "Construcción Edificio Central",
  "cliente": "Constructora ABC",
  "responsable_obra": "Ing. Carlos López",
  "fecha_inicio": "2025-01-15",
  "fecha_fin_estimada": "2025-06-30"
}
```

### Movimientos
```http
# Registrar préstamo
POST /movimientos
{
  "componente_id": 1,
  "obra_id": 2,
  "tipo": "salida",
  "fecha_devolucion_programada": "2025-02-15",
  "responsable_externo": "Juan Constructor"
}

# Registrar devolución
POST /movimientos
{
  "componente_id": 1,
  "tipo": "devolucion",
  "observaciones": "Devuelto en buen estado"
}

# Historial de movimientos
GET /movimientos/:componente_id/historial
```

### Dashboard
```http
# Estadísticas generales
GET /dashboard/stats
Response:
{
  "total_componentes": 1250,
  "disponibles": 890,
  "en_uso": 310,
  "en_mantenimiento": 35,
  "obras_activas": 8,
  "alertas_pendientes": 12
}

# Componentes por estado
GET /dashboard/componentes-estado

# Alertas recientes
GET /dashboard/alertas?limit=10
```

## Códigos de Estado HTTP
- 200: OK
- 201: Creado
- 400: Error de validación
- 401: No autorizado
- 403: Prohibido
- 404: No encontrado
- 500: Error del servidor

## Paginación
Todas las listas soportan paginación:
```
?page=1&limit=20
```

Response incluye metadata:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 156,
    "pages": 8
  }
}
```