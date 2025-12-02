const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'vuelo'
};

let pool;

async function initDB() {
    try {
        pool = mysql.createPool({
            ...dbConfig,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });
        console.log('Conectado a la base de datos MySQL - Vuelo');
    } catch (error) {
        console.error('Error al conectar a la base de datos:', error);
        process.exit(1);
    }
}

app.get('/aerolineas', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT id_aerolinea, nombre, codigo_iata, pais_origen, fecha_fundacion, activo
            FROM Aerolinea
            ORDER BY nombre
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/aerolineas/activas', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT id_aerolinea, nombre, codigo_iata, pais_origen, fecha_fundacion 
            FROM Aerolinea 
            WHERE activo = true 
            ORDER BY nombre
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/aerolineas/:id/vuelos', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.execute(`
            SELECT id_vuelo, numero_vuelo, origen, destino, fecha_salida, fecha_llegada, 
                   estado, capacidad_asientos, precio_base
            FROM Vuelo
            WHERE id_aerolinea = ?
            ORDER BY fecha_salida
        `, [id]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/vuelos', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT v.id_vuelo, v.id_aerolinea, v.numero_vuelo, v.origen, v.destino,
                   v.fecha_salida, v.fecha_llegada, v.estado, v.capacidad_asientos, v.precio_base,
                   a.nombre as aerolinea_nombre, a.codigo_iata
            FROM Vuelo v
            LEFT JOIN Aerolinea a ON v.id_aerolinea = a.id_aerolinea
            ORDER BY v.fecha_salida DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/vuelos/buscar', async (req, res) => {
    try {
        const { origen, destino, fecha } = req.query;
        let query = `
            SELECT v.id_vuelo, v.numero_vuelo, v.origen, v.destino, v.fecha_salida, 
                   v.fecha_llegada, v.estado, v.capacidad_asientos, v.precio_base,
                   a.nombre as aerolinea_nombre, a.codigo_iata
            FROM Vuelo v
            JOIN Aerolinea a ON v.id_aerolinea = a.id_aerolinea
            WHERE v.estado != 'Cancelado'
        `;
        const params = [];
        
        if (origen) {
            query += ' AND v.origen = ?';
            params.push(origen);
        }
        if (destino) {
            query += ' AND v.destino = ?';
            params.push(destino);
        }
        if (fecha) {
            query += ' AND DATE(v.fecha_salida) = ?';
            params.push(fecha);
        }
        
        query += ' ORDER BY v.fecha_salida';
        
        const [rows] = await pool.execute(query, params);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/vuelos/hoy', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT v.id_vuelo, v.numero_vuelo, v.origen, v.destino, v.fecha_salida, 
                   v.fecha_llegada, v.estado, a.nombre as aerolinea_nombre
            FROM Vuelo v
            JOIN Aerolinea a ON v.id_aerolinea = a.id_aerolinea
            WHERE DATE(v.fecha_salida) = CURDATE() AND v.estado != 'Cancelado'
            ORDER BY v.fecha_salida
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/vuelos/retrasados', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT * FROM Vuelo WHERE estado = 'Retrasado';
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/reservaciones/pasajero/:documento', async (req, res) => {
    try {
        const { documento } = req.params;
        const [rows] = await pool.execute(`
            SELECT r.id_reservacion, r.nombre_pasajero, r.asiento, r.fecha_reservacion, 
                   r.estado, r.precio_total,
                   v.numero_vuelo, v.origen, v.destino, v.fecha_salida, v.fecha_llegada,
                   a.nombre as aerolinea_nombre, a.codigo_iata
            FROM Reservacion r
            JOIN Vuelo v ON r.id_vuelo = v.id_vuelo
            JOIN Aerolinea a ON v.id_aerolinea = a.id_aerolinea
            WHERE r.documento_identidad = ?
            ORDER BY r.fecha_reservacion DESC
        `, [documento]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/vuelos/:id/reservaciones', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.execute(`
            SELECT id_reservacion, nombre_pasajero, documento_identidad, asiento, 
                   fecha_reservacion, estado, precio_total
            FROM Reservacion
            WHERE id_vuelo = ?
            ORDER BY asiento
        `, [id]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/vuelos/:id/disponibilidad', async (req, res) => {
    try {
        const { id } = req.params;
        const [vueloRows] = await pool.execute(`
            SELECT capacidad_asientos, precio_base
            FROM Vuelo
            WHERE id_vuelo = ?
        `, [id]);
        
        if (vueloRows.length === 0) {
            return res.status(404).json({ error: 'Vuelo no encontrado' });
        }
        
        const [reservacionRows] = await pool.execute(`
            SELECT COUNT(*) as asientos_ocupados
            FROM Reservacion
            WHERE id_vuelo = ? AND estado = 'Confirmada'
        `, [id]);
        
        const vuelo = vueloRows[0];
        const ocupados = reservacionRows[0].asientos_ocupados;
        const disponibles = vuelo.capacidad_asientos - ocupados;
        
        res.json({
            capacidad_total: vuelo.capacidad_asientos,
            asientos_ocupados: ocupados,
            asientos_disponibles: disponibles,
            precio_base: vuelo.precio_base
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/reservaciones/confirmadas', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT COUNT(*) as total_confirmadas FROM Reservacion WHERE estado = 'Confirmada';
        `);
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/vuelos/reservaciones', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT v.id_vuelo, v.numero_vuelo, v.origen, v.destino, v.fecha_salida, v.fecha_llegada, v.estado,
                   r.id_reservacion, r.nombre_pasajero, r.asiento, r.estado as estado_reservacion
            FROM Vuelo v
            LEFT JOIN Reservacion r ON v.id_vuelo = r.id_vuelo
            ORDER BY v.fecha_salida;
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/estadisticas/aerolineas', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT a.id_aerolinea, a.nombre, a.codigo_iata,
                   COUNT(v.id_vuelo) as total_vuelos,
                   COUNT(r.id_reservacion) as total_reservaciones,
                   SUM(CASE WHEN r.estado = 'Confirmada' THEN r.precio_total ELSE 0 END) as ingresos
            FROM Aerolinea a
            LEFT JOIN Vuelo v ON a.id_aerolinea = v.id_aerolinea
            LEFT JOIN Reservacion r ON v.id_vuelo = r.id_vuelo
            WHERE a.activo = true
            GROUP BY a.id_aerolinea, a.nombre, a.codigo_iata
            ORDER BY ingresos DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/aerolineas', async (req, res) => {
    try {
        const { nombre, codigo_iata, pais_origen, fecha_fundacion } = req.body;
        
        if (!nombre || !codigo_iata || !pais_origen) {
            return res.status(400).json({ error: 'Faltan campos obligatorios: nombre, codigo_iata, pais_origen' });
        }
        
        const [result] = await pool.execute(`
            INSERT INTO Aerolinea (nombre, codigo_iata, pais_origen, fecha_fundacion, activo)
            VALUES (?, ?, ?, ?, true)
        `, [nombre, codigo_iata, pais_origen, fecha_fundacion]);
        
        res.json({ id: result.insertId, message: 'Aerolínea creada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/aerolineas/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, codigo_iata, pais_origen, fecha_fundacion, activo } = req.body;
        
        await pool.execute(`
            UPDATE Aerolinea 
            SET nombre = ?, codigo_iata = ?, pais_origen = ?, fecha_fundacion = ?, activo = ?
            WHERE id_aerolinea = ?
        `, [nombre, codigo_iata, pais_origen, fecha_fundacion, activo, id]);
        
        res.json({ message: 'Aerolínea actualizada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/vuelos', async (req, res) => {
    try {
        const { id_aerolinea, numero_vuelo, origen, destino, fecha_salida, fecha_llegada, capacidad_asientos, precio_base } = req.body;
        
        if (!id_aerolinea || !numero_vuelo || !origen || !destino || !fecha_salida || !fecha_llegada || !capacidad_asientos || !precio_base) {
            return res.status(400).json({ error: 'Faltan campos obligatorios' });
        }
        
        const [result] = await pool.execute(`
            INSERT INTO Vuelo (id_aerolinea, numero_vuelo, origen, destino, fecha_salida, fecha_llegada, capacidad_asientos, precio_base)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [id_aerolinea, numero_vuelo, origen, destino, fecha_salida, fecha_llegada, capacidad_asientos, precio_base]);
        
        res.json({ id: result.insertId, message: 'Vuelo creado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/vuelos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { id_aerolinea, numero_vuelo, origen, destino, fecha_salida, fecha_llegada, estado, capacidad_asientos, precio_base } = req.body;
        
        await pool.execute(`
            UPDATE Vuelo 
            SET id_aerolinea = ?, numero_vuelo = ?, origen = ?, destino = ?, 
                fecha_salida = ?, fecha_llegada = ?, estado = ?, capacidad_asientos = ?, precio_base = ?
            WHERE id_vuelo = ?
        `, [id_aerolinea, numero_vuelo, origen, destino, fecha_salida, fecha_llegada, estado, capacidad_asientos, precio_base, id]);
        
        res.json({ message: 'Vuelo actualizado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/reservaciones', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT r.id_reservacion, r.id_vuelo, r.nombre_pasajero, r.documento_identidad, r.asiento,
                   r.fecha_reservacion, r.estado, r.precio_total,
                   v.numero_vuelo, v.origen, v.destino,
                   a.nombre as aerolinea_nombre, a.codigo_iata
            FROM Reservacion r
            JOIN Vuelo v ON r.id_vuelo = v.id_vuelo
            JOIN Aerolinea a ON v.id_aerolinea = a.id_aerolinea
            ORDER BY r.fecha_reservacion DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/reservaciones', async (req, res) => {
    try {
        const { id_vuelo, nombre_pasajero, documento_identidad, asiento, precio_total } = req.body;
        
        if (!id_vuelo || !nombre_pasajero || !documento_identidad || !asiento || !precio_total) {
            return res.status(400).json({ error: 'Faltan campos obligatorios' });
        }
        
        // Verificar disponibilidad del asiento
        const [checkRows] = await pool.execute(`
            SELECT COUNT(*) as ocupado
            FROM Reservacion
            WHERE id_vuelo = ? AND asiento = ? AND estado = 'Confirmada'
        `, [id_vuelo, asiento]);
        
        if (checkRows[0].ocupado > 0) {
            return res.status(400).json({ error: 'El asiento ya está ocupado' });
        }
        
        const [result] = await pool.execute(`
            INSERT INTO Reservacion (id_vuelo, nombre_pasajero, documento_identidad, asiento, precio_total)
            VALUES (?, ?, ?, ?, ?)
        `, [id_vuelo, nombre_pasajero, documento_identidad, asiento, precio_total]);
        
        res.json({ id: result.insertId, message: 'Reservación creada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/reservaciones/:id/cancelar', async (req, res) => {
    try {
        const { id } = req.params;
        
        await pool.execute(`
            UPDATE Reservacion 
            SET estado = 'Cancelada'
            WHERE id_reservacion = ?
        `, [id]);
        
        res.json({ message: 'Reservación cancelada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/', (req, res) => {
    res.json({
        message: 'API del Sistema de Vuelos',
        endpoints: [
            'GET /aerolineas/activas - Listar aerolíneas activas',
            'GET /aerolineas/:id/vuelos - Vuelos de una aerolínea',
            'GET /vuelos/buscar?origen=X&destino=Y&fecha=Z - Buscar vuelos',
            'GET /vuelos/hoy - Vuelos de hoy',
            'GET /reservaciones/pasajero/:documento - Reservaciones de pasajero',
            'GET /vuelos/:id/reservaciones - Reservaciones de un vuelo',
            'GET /vuelos/:id/disponibilidad - Disponibilidad de asientos',
            'GET /estadisticas/aerolineas - Estadísticas por aerolínea',
            'GET /vuelos/retrasados - Vuelos retrasados',
            'GET /reservaciones/confirmadas - Reservaciones confirmadas',
            'GET /vuelos/reservaciones - Vuelos con reservaciones',
            '--- CRUD Endpoints ---',
            'POST /aerolineas - Crear aerolínea',
            'PUT /aerolineas/:id - Actualizar aerolínea',
            'POST /vuelos - Crear vuelo',
            'PUT /vuelos/:id - Actualizar vuelo',
            'POST /reservaciones - Crear reservación',
            'PUT /reservaciones/:id/cancelar - Cancelar reservación'
        ]
    });
});

async function startServer() {
    await initDB();
    
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Servidor corriendo en http://0.0.0.0:${PORT}`);
        console.log(`También accesible en http://192.168.1.29:${PORT}`);
        console.log('API del Sistema de Vuelos lista para usar');
    });
}

process.on('unhandledRejection', (error) => {
    console.error('Error no manejado:', error);
});

process.on('uncaughtException', (error) => {
    console.error('Excepción no capturada:', error);
    process.exit(1);
});

startServer();
