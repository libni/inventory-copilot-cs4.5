-- Sistema de Inventario de Andamios - Esquema de Base de Datos
-- Fecha: 2025-12-19

-- Crear base de datos
-- CREATE DATABASE inventario_andamios;
-- USE inventario_andamios;

-- Tabla de ubicaciones/almacenes
CREATE TABLE ubicaciones (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    direccion TEXT,
    responsable VARCHAR(100),
    telefono VARCHAR(20),
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de tipos de componentes
CREATE TABLE tipos_componentes (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    unidad_medida VARCHAR(20) DEFAULT 'unidad',
    vida_util_dias INT DEFAULT 365,
    activo BOOLEAN DEFAULT TRUE
);

-- Tabla principal de componentes
CREATE TABLE componentes (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    tipo_id INT NOT NULL REFERENCES tipos_componentes(id),
    descripcion TEXT,
    fabricante VARCHAR(100),
    modelo VARCHAR(100),
    fecha_compra DATE,
    precio_compra DECIMAL(10,2),
    estado ENUM('disponible', 'en_uso', 'mantenimiento', 'dañado', 'dado_de_baja') DEFAULT 'disponible',
    ubicacion_id INT REFERENCES ubicaciones(id),
    peso DECIMAL(8,2),
    dimensiones VARCHAR(100),
    codigo_qr VARCHAR(255),
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_codigo (codigo),
    INDEX idx_estado (estado),
    INDEX idx_tipo_estado (tipo_id, estado),
    INDEX idx_ubicacion (ubicacion_id)
);

-- Tabla de obras/proyectos
CREATE TABLE obras (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    nombre VARCHAR(200) NOT NULL,
    cliente VARCHAR(150),
    direccion TEXT,
    responsable_obra VARCHAR(100),
    telefono VARCHAR(20),
    fecha_inicio DATE,
    fecha_fin_estimada DATE,
    fecha_fin_real DATE,
    estado ENUM('planificada', 'activa', 'pausada', 'completada', 'cancelada') DEFAULT 'planificada',
    presupuesto DECIMAL(15,2),
    observaciones TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_codigo (codigo),
    INDEX idx_estado (estado),
    INDEX idx_fechas (fecha_inicio, fecha_fin_estimada)
);

-- Tabla de usuarios del sistema
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nombre_completo VARCHAR(150) NOT NULL,
    rol ENUM('admin', 'supervisor', 'operario', 'consulta') DEFAULT 'operario',
    telefono VARCHAR(20),
    activo BOOLEAN DEFAULT TRUE,
    ultimo_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de movimientos de inventario
CREATE TABLE movimientos (
    id SERIAL PRIMARY KEY,
    componente_id INT NOT NULL REFERENCES componentes(id),
    obra_id INT REFERENCES obras(id),
    ubicacion_origen_id INT REFERENCES ubicaciones(id),
    ubicacion_destino_id INT REFERENCES ubicaciones(id),
    tipo ENUM('entrada', 'salida', 'transferencia', 'devolucion', 'baja') NOT NULL,
    cantidad INT NOT NULL DEFAULT 1,
    fecha_movimiento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_devolucion_programada DATE NULL,
    usuario_id INT NOT NULL REFERENCES usuarios(id),
    responsable_externo VARCHAR(100),
    observaciones TEXT,
    documento_referencia VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_componente (componente_id),
    INDEX idx_obra (obra_id),
    INDEX idx_fecha (fecha_movimiento),
    INDEX idx_tipo (tipo)
);

-- Tabla de mantenimientos
CREATE TABLE mantenimientos (
    id SERIAL PRIMARY KEY,
    componente_id INT NOT NULL REFERENCES componentes(id),
    tipo ENUM('inspeccion_rutinaria', 'inspeccion_detallada', 'reparacion_menor', 'reparacion_mayor', 'limpieza', 'certificacion') NOT NULL,
    fecha_programada DATE NOT NULL,
    fecha_realizada DATE NULL,
    costo DECIMAL(10,2) DEFAULT 0.00,
    proveedor VARCHAR(100),
    descripcion_trabajo TEXT,
    observaciones TEXT,
    estado ENUM('programado', 'en_proceso', 'completado', 'cancelado') DEFAULT 'programado',
    realizado_por VARCHAR(100),
    usuario_id INT REFERENCES usuarios(id),
    proximo_mantenimiento DATE NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_componente (componente_id),
    INDEX idx_fecha_programada (fecha_programada),
    INDEX idx_estado (estado)
);

-- Insertar datos de ejemplo
INSERT INTO ubicaciones (codigo, nombre, direccion, responsable) VALUES
('ALM001', 'Almacén Central', 'Av. Industrial 123, Ciudad', 'Juan Pérez'),
('ALM002', 'Almacén Norte', 'Calle Norte 456, Zona Norte', 'María García');

INSERT INTO tipos_componentes (codigo, nombre, descripcion, vida_util_dias) VALUES
('TUB48', 'Tubo 48mm', 'Tubo vertical estándar 48mm diámetro', 1825),
('CON90', 'Conector 90°', 'Conector en ángulo recto', 1095),
('PLAT', 'Plataforma', 'Plataforma de trabajo estándar', 1460);