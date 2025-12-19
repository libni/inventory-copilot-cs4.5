-- Script de configuración inicial
-- Ejecutar después de crear la base de datos con schema.sql

-- Insertar usuarios por defecto con contraseñas hasheadas
-- Contraseña por defecto: "admin123" 
INSERT INTO usuarios (username, email, password_hash, nombre_completo, rol) VALUES
('admin', 'admin@empresa.com', '$2b$10$K7L/8Y1bt7jF.G7K7L/8Ye7jF.G7K7L/8Ye7jF.G7K7L/8Ye7jF.G', 'Administrador Sistema', 'admin'),
('supervisor1', 'supervisor@empresa.com', '$2b$10$K7L/8Y1bt7jF.G7K7L/8Ye7jF.G7K7L/8Ye7jF.G7K7L/8Ye7jF.G', 'Supervisor Principal', 'supervisor'),
('operario1', 'operario@empresa.com', '$2b$10$K7L/8Y1bt7jF.G7K7L/8Ye7jF.G7K7L/8Ye7jF.G7K7L/8Ye7jF.G', 'Operario de Almacén', 'operario');

-- Insertar componentes de ejemplo
INSERT INTO componentes (codigo, tipo_id, descripcion, fabricante, fecha_compra, precio_compra, ubicacion_id) VALUES
('TUB001', 1, 'Tubo vertical 2m x 48mm', 'Aceros SA', '2024-01-15', 150.00, 1),
('TUB002', 1, 'Tubo vertical 2m x 48mm', 'Aceros SA', '2024-01-15', 150.00, 1),
('TUB003', 1, 'Tubo vertical 2m x 48mm', 'Aceros SA', '2024-01-15', 150.00, 1),
('CON001', 2, 'Conector doble 90°', 'MetalMax', '2024-01-20', 75.50, 1),
('CON002', 2, 'Conector doble 90°', 'MetalMax', '2024-01-20', 75.50, 1),
('PLAT001', 3, 'Plataforma metálica 2x0.6m', 'Plataformas Pro', '2024-02-01', 420.00, 1),
('PLAT002', 3, 'Plataforma metálica 2x0.6m', 'Plataformas Pro', '2024-02-01', 420.00, 1),
('BASE001', 4, 'Base ajustable con tornillo', 'Bases Tech', '2024-01-10', 89.90, 1),
('BASE002', 4, 'Base ajustable con tornillo', 'Bases Tech', '2024-01-10', 89.90, 1),
('GUARD001', 5, 'Guardacuerpo lateral', 'Seguridad Total', '2024-01-25', 125.00, 1);

-- Insertar obras de ejemplo
INSERT INTO obras (codigo, nombre, cliente, direccion, responsable_obra, fecha_inicio, fecha_fin_estimada, estado) VALUES
('OBRA2024001', 'Edificio Comercial Centro', 'Constructora ABC', 'Av. Principal 123', 'Ing. Carlos López', '2024-12-01', '2025-03-15', 'activa'),
('OBRA2024002', 'Residencial Las Flores', 'Inmobiliaria XYZ', 'Calle Flores 456', 'Arq. Ana García', '2024-11-15', '2025-02-28', 'activa'),
('OBRA2024003', 'Torre Empresarial Norte', 'Desarrollos Norte', 'Zona Industrial', 'Ing. Miguel Ruiz', '2025-01-10', '2025-08-30', 'planificada');

-- Insertar algunos movimientos de ejemplo
INSERT INTO movimientos (componente_id, obra_id, tipo, usuario_id, observaciones) VALUES
(1, 1, 'salida', 2, 'Asignado para estructura principal'),
(2, 1, 'salida', 2, 'Asignado para estructura principal'),
(4, 1, 'salida', 2, 'Conectores para nivel 1'),
(6, 2, 'salida', 2, 'Plataforma para nivel 2');

-- Actualizar estado de componentes prestados
UPDATE componentes SET estado = 'en_uso' WHERE id IN (1, 2, 4, 6);

-- Insertar mantenimientos programados
INSERT INTO mantenimientos (componente_id, tipo, fecha_programada, descripcion_trabajo, usuario_id) VALUES
(3, 'inspeccion_rutinaria', '2025-01-15', 'Inspección trimestral de seguridad', 1),
(5, 'limpieza', '2025-01-10', 'Limpieza y revisión general', 2),
(8, 'inspeccion_detallada', '2025-01-20', 'Inspección anual completa', 1);

-- Configuraciones iniciales del sistema
INSERT INTO configuraciones (clave, valor, descripcion, tipo) VALUES
('empresa_nombre', 'Mi Empresa de Andamios S.A.', 'Nombre completo de la empresa', 'string'),
('empresa_direccion', 'Av. Industrial 123, Ciudad Industrial', 'Dirección principal', 'string'),
('empresa_telefono', '+1-555-0123', 'Teléfono principal', 'string'),
('moneda_default', 'USD', 'Moneda por defecto del sistema', 'string'),
('backup_hora', '02:00', 'Hora diaria para backup automático', 'string');