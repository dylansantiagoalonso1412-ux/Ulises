-- Crear base de datos (opcional)
-- CREATE DATABASE vuelo;
-- USE vuelo;

-- Tabla Aerolinea
CREATE TABLE Aerolinea (
    id_aerolinea INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    codigo_iata VARCHAR(3) UNIQUE NOT NULL,
    pais_origen VARCHAR(100) NOT NULL,
    fecha_fundacion DATE,
    activo BOOLEAN DEFAULT TRUE
);

-- Tabla Vuelo
CREATE TABLE Vuelo (
    id_vuelo INT AUTO_INCREMENT PRIMARY KEY,
    id_aerolinea INT,
    numero_vuelo VARCHAR(10) NOT NULL,
    origen VARCHAR(100) NOT NULL,
    destino VARCHAR(100) NOT NULL,
    fecha_salida DATETIME NOT NULL,
    fecha_llegada DATETIME NOT NULL,
    estado ENUM('Programado', 'En Vuelo', 'Aterrizado', 'Cancelado') DEFAULT 'Programado',
    capacidad_asientos INT NOT NULL,
    precio_base DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (id_aerolinea) REFERENCES Aerolinea(id_aerolinea) ON DELETE SET NULL ON UPDATE CASCADE
);

-- Tabla Reservacion
CREATE TABLE Reservacion (
    id_reservacion INT AUTO_INCREMENT PRIMARY KEY,
    id_vuelo INT,
    nombre_pasajero VARCHAR(150) NOT NULL,
    documento_identidad VARCHAR(50) NOT NULL,
    asiento VARCHAR(5) NOT NULL,
    fecha_reservacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('Confirmada', 'Pendiente', 'Cancelada') DEFAULT 'Confirmada',
    precio_total DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (id_vuelo) REFERENCES Vuelo(id_vuelo) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Índices para mejorar el rendimiento
CREATE INDEX idx_vuelo_aerolinea ON Vuelo(id_aerolinea);
CREATE INDEX idx_vuelo_origen_destino ON Vuelo(origen, destino);
CREATE INDEX idx_vuelo_fecha_salida ON Vuelo(fecha_salida);
CREATE INDEX idx_vuelo_estado ON Vuelo(estado);
CREATE INDEX idx_reservacion_vuelo ON Reservacion(id_vuelo);
CREATE INDEX idx_reservacion_pasajero ON Reservacion(documento_identidad);
CREATE INDEX idx_reservacion_fecha ON Reservacion(fecha_reservacion);
CREATE INDEX idx_reservacion_estado ON Reservacion(estado);

-- Funciones y consultas adicionales

-- 1. Obtener todos los vuelos de una aerolínea específica
-- SELECT * FROM Vuelo WHERE id_aerolinea = [id_aerolinea];

-- 2. Buscar vuelos por origen y destino
-- SELECT * FROM Vuelo WHERE origen = '[origen]' AND destino = '[destino]' AND fecha_salida > NOW();

-- 3. Obtener reservaciones de un pasajero
-- SELECT * FROM Reservacion WHERE documento_identidad = '[documento]';

-- 4. Verificar disponibilidad de asientos en un vuelo
-- SELECT COUNT(*) as asientos_ocupados FROM Reservacion 
-- WHERE id_vuelo = [id_vuelo] AND estado = 'Confirmada';

-- 5. Cancelar una reservación
-- UPDATE Reservacion SET estado = 'Cancelada' WHERE id_reservacion = [id_reservacion];

-- 6. Obtener ingresos totales por vuelo
-- SELECT SUM(precio_total) as ingresos_totales FROM Reservacion 
-- WHERE id_vuelo = [id_vuelo] AND estado = 'Confirmada';

-- 7. Listar aerolíneas activas
-- SELECT * FROM Aerolinea WHERE activo = TRUE ORDER BY nombre;

-- 8. Vuelos programados para hoy
-- SELECT * FROM Vuelo WHERE DATE(fecha_salida) = CURDATE() AND estado != 'Cancelado';

-- 9. Pasajeros de un vuelo específico
-- SELECT nombre_pasajero, documento_identidad, asiento, estado 
-- FROM Reservacion WHERE id_vuelo = [id_vuelo] ORDER BY asiento;

-- 10. Estadísticas de reservaciones por aerolínea
-- SELECT a.nombre, COUNT(r.id_reservacion) as total_reservaciones, 
-- SUM(CASE WHEN r.estado = 'Confirmada' THEN r.precio_total ELSE 0 END) as ingresos
-- FROM Aerolinea a
-- LEFT JOIN Vuelo v ON a.id_aerolinea = v.id_aerolinea
-- LEFT JOIN Reservacion r ON v.id_vuelo = r.id_vuelo
-- GROUP BY a.id_aerolinea, a.nombre
-- ORDER BY ingresos DESC;
