# Diseño de Base de Datos - Sistema de Inventario de Andamios

## Diagrama Relacional

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   ubicaciones   │    │ tipos_componentes│    │   componentes   │
├─────────────────┤    ├──────────────────┤    ├─────────────────┤
│ id (PK)         │    │ id (PK)          │    │ id (PK)         │
│ codigo          │    │ codigo           │    │ codigo          │
│ nombre          │◄──┐│ nombre           │◄──┐│ tipo_id (FK)    │
│ direccion       │   ││ descripcion      │   ││ descripcion     │
│ responsable     │   ││ unidad_medida    │   ││ fabricante      │
│ telefono        │   ││ vida_util_dias   │   ││ modelo          │
│ activo          │   ││ activo           │   ││ fecha_compra    │
│ created_at      │   │└──────────────────┘   ││ precio_compra   │
│ updated_at      │   │                       ││ estado          │
└─────────────────┘   │                       ││ ubicacion_id(FK)│
                      │                       ││ peso            │
                      │                       ││ dimensiones     │
                      │                       ││ codigo_qr       │
                      │                       ││ observaciones   │
                      │                       ││ created_at      │
                      │                       ││ updated_at      │
                      │                       │└─────────────────┘
                      │                       │
┌─────────────────┐   │   ┌──────────────────┐│   ┌─────────────────┐
│     obras       │   │   │    usuarios      ││   │   movimientos   │
├─────────────────┤   │   ├──────────────────┤│   ├─────────────────┤
│ id (PK)         │◄──┼──┐│ id (PK)          ││   │ id (PK)         │
│ codigo          │   │  ││ username         ││   │ componente_id(FK)│
│ nombre          │   │  ││ email            ││   │ obra_id (FK)    │
│ cliente         │   │  ││ password_hash    ││   │ ubicacion_origen│
│ direccion       │   │  ││ nombre_completo  ││   │ ubicacion_destino│
│ responsable_obra│   │  ││ rol              ││   │ tipo            │
│ telefono        │   │  ││ telefono         ││   │ cantidad        │
│ fecha_inicio    │   │  ││ activo           ││   │ fecha_movimiento│
│ fecha_fin_est   │   │  ││ ultimo_login     ││   │ fecha_dev_prog  │
│ fecha_fin_real  │   │  ││ created_at       ││   │ usuario_id (FK) │
│ estado          │   │  ││ updated_at       ││   │ responsable_ext │
│ presupuesto     │   │  │└──────────────────┘│   │ observaciones   │
│ observaciones   │   │  │                    │   │ doc_referencia  │
│ created_at      │   │  │                    │   │ created_at      │
│ updated_at      │   │  │                    │   └─────────────────┘
└─────────────────┘   │  │                    │
                      │  │                    │
┌─────────────────┐   │  │                    │
│ mantenimientos  │   │  │                    │
├─────────────────┤   │  │                    │
│ id (PK)         │   │  │                    │
│ componente_id(FK)───┼──┘                    │
│ tipo            │   │                       │
│ fecha_programada│   │                       │
│ fecha_realizada │   │                       │
│ costo           │   │                       │
│ proveedor       │   │                       │
│ descripcion_trab│   │                       │
│ observaciones   │   │                       │
│ estado          │   │                       │
│ realizado_por   │   │                       │
│ usuario_id (FK) │───┘
│ proximo_mant    │
│ created_at      │
│ updated_at      │
└─────────────────┘
```

## Descripción de Tablas

### ubicaciones
Almacenes, depósitos y ubicaciones temporales de obra.
- **Propósito**: Controlar dónde se encuentran físicamente los componentes
- **Relaciones**: Componentes pueden estar en una ubicación

### tipos_componentes
Catálogo de tipos de elementos de andamio.
- **Propósito**: Clasificación y estandarización de componentes
- **Campos clave**: `vida_util_dias` para programar mantenimientos

### componentes
Registro individual de cada elemento físico.
- **Propósito**: Inventario detallado con trazabilidad
- **Estados**: disponible, en_uso, mantenimiento, dañado, dado_de_baja
- **Campos únicos**: `codigo` para identificación QR

### obras
Proyectos donde se utilizan los andamios.
- **Propósito**: Seguimiento de asignaciones y responsabilidades
- **Control**: Fechas de inicio/fin para alertas de devolución

### usuarios
Personal autorizado para usar el sistema.
- **Roles**: admin, supervisor, operario, consulta
- **Seguridad**: Passwords hasheados, control de sesiones

### movimientos
Historial completo de movimientos de inventario.
- **Tipos**: entrada, salida, transferencia, devolucion, baja
- **Trazabilidad**: Quién, cuándo, dónde, por qué

### mantenimientos
Programación y seguimiento de mantenimiento preventivo.
- **Tipos**: inspecciones, reparaciones, limpiezas, certificaciones
- **Alertas**: Basadas en `fecha_programada` y `vida_util_dias`

## Índices Importantes

```sql
-- Para búsquedas frecuentes
CREATE INDEX idx_componentes_estado_tipo ON componentes(estado, tipo_id);
CREATE INDEX idx_movimientos_fecha_tipo ON movimientos(fecha_movimiento, tipo);
CREATE INDEX idx_mantenimientos_programados ON mantenimientos(fecha_programada, estado);

-- Para reportes de utilización
CREATE INDEX idx_obras_activas ON obras(estado, fecha_inicio, fecha_fin_estimada);
CREATE INDEX idx_componentes_ubicacion ON componentes(ubicacion_id, estado);
```

## Reglas de Negocio Implementadas

1. **Un componente solo puede estar en una ubicación**
2. **Los movimientos mantienen trazabilidad completa**
3. **El estado del componente se actualiza automáticamente con los movimientos**
4. **Los mantenimientos se programan según vida útil del tipo**
5. **Las alertas se generan automáticamente por triggers/cron jobs**

## Consideraciones de Performance

- Particionado de tabla `movimientos` por fecha para grandes volúmenes
- Índices compuestos para consultas frecuentes del dashboard
- Soft deletes para mantener integridad referencial
- Paginación obligatoria en listados grandes