const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'vuelo'
};

const AEROLINEAS = [
    { nombre: "Aeroméxico", codigo_iata: "AM", pais: "México" },
    { nombre: "Volaris", codigo_iata: "Y4", pais: "México" },
    { nombre: "Viva Aerobus", codigo_iata: "VB", pais: "México" },
    { nombre: "American Airlines", codigo_iata: "AA", pais: "Estados Unidos" },
    { nombre: "Delta Air Lines", codigo_iata: "DL", pais: "Estados Unidos" },
    { nombre: "United Airlines", codigo_iata: "UA", pais: "Estados Unidos" },
    { nombre: "Southwest Airlines", codigo_iata: "WN", pais: "Estados Unidos" },
    { nombre: "JetBlue Airways", codigo_iata: "B6", pais: "Estados Unidos" },
    { nombre: "Air Canada", codigo_iata: "AC", pais: "Canadá" },
    { nombre: "WestJet", codigo_iata: "WS", pais: "Canadá" },
    { nombre: "LATAM Airlines", codigo_iata: "LA", pais: "Chile" },
    { nombre: "Avianca", codigo_iata: "AV", pais: "Colombia" },
    { nombre: "Copa Airlines", codigo_iata: "CM", pais: "Panamá" },
    { nombre: "Iberia", codigo_iata: "IB", pais: "España" },
    { nombre: "Air Europa", codigo_iata: "UX", pais: "España" }
];

const CIUDADES = [
    "Ciudad de México", "Guadalajara", "Monterrey", "Cancún", "Tijuana",
    "Los Ángeles", "Nueva York", "Chicago", "Houston", "Miami",
    "Toronto", "Vancouver", "Montreal", "Calgary", "Ottawa",
    "Bogotá", "Medellín", "Cali", "Cartagena", "Barranquilla",
    "Santiago", "Valparaíso", "Concepción", "La Serena", "Antofagasta",
    "Buenos Aires", "Córdoba", "Rosario", "Mendoza", "La Plata",
    "Lima", "Arequipa", "Cusco", "Trujillo", "Chiclayo",
    "Caracas", "Valencia", "Maracaibo", "Barquisimeto", "Maracay",
    "Quito", "Guayaquil", "Cuenca", "Santo Domingo", "Manta",
    "Panamá", "Ciudad de Panamá", "Colón", "David", "Santiago",
    "Madrid", "Barcelona", "Valencia", "Sevilla", "Bilbao",
    "París", "Lyon", "Marsella", "Toulouse", "Niza",
    "Londres", "Manchester", "Birmingham", "Glasgow", "Liverpool",
    "Roma", "Milán", "Nápoles", "Turín", "Florencia",
    "Berlín", "Múnich", "Hamburgo", "Fráncfort", "Colonia"
];

const NOMBRES_PASAJEROS = [
    "Juan", "María", "Carlos", "Ana", "Luis", "Carmen", "José", "Laura", 
    "Miguel", "Sofía", "Francisco", "Elena", "Antonio", "Isabel", "Manuel",
    "Patricia", "Javier", "Marta", "Daniel", "Cristina", "David", "Beatriz",
    "Alejandro", "Teresa", "Sergio", "Nuria", "Pablo", "Raquel", "Adrián",
    "Miriam", "Rubén", "Sara", "Álvaro", "Claudia", "Jorge", "Irene",
    "Roberto", "Andrea", "Fernando", "Silvia", "Ricardo", "Eva", "Víctor",
    "Pedro", "Mónica", "Rafael", "Lucía", "Samuel", "Paula", "Hugo", "Noelia"
];

const APELLIDOS = [
    "García", "Rodríguez", "González", "López", "Martínez", "Sánchez", 
    "Pérez", "Gómez", "Martín", "Serrano", "Díaz", "Fernández", "Moreno",
    "Muñoz", "Álvarez", "Jiménez", "Ruiz", "Hernández", "Torres", "Domínguez",
    "Vázquez", "Ramos", "Romero", "Alonso", "Gutiérrez", "Navarro", "Molina",
    "Guerrero", "Lorenzo", "Morales", "Ortega", "Delgado", "Castro", "Ortiz",
    "Gil", "Marín", "León", "Blanco", "Mendoza", "Cruz", "Flores", "Cabrera"
];

function getRandomElement(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function generarFecha(minYear, maxYear) {
    const year = minYear + Math.floor(Math.random() * (maxYear - minYear + 1));
    const month = Math.floor(Math.random() * 12) + 1;
    const day = Math.floor(Math.random() * 28) + 1;
    return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
}

function generarFechaHora(minYear, maxYear) {
    const fecha = generarFecha(minYear, maxYear);
    const hora = Math.floor(Math.random() * 24);
    const minuto = Math.floor(Math.random() * 60);
    return `${fecha} ${hora.toString().padStart(2, '0')}:${minuto.toString().padStart(2, '0')}:00`;
}

function generarPrecio() {
    return (Math.random() * 5000 + 500).toFixed(2); // Entre $500 y $5500
}

function generarCapacidad() {
    const capacidades = [120, 150, 180, 200, 220, 250, 300, 350];
    return getRandomElement(capacidades);
}

function generarAsiento(fila, columna) {
    const filas = 'ABCDEFGHIJKL';
    return `${filas[fila]}${columna}`;
}

async function generarAerolineas(connection) {
    const ids = [];
    
    for (const aerolinea of AEROLINEAS) {
        const fechaFundacion = generarFecha(1920, 2010);
        const activo = Math.random() > 0.1; // 90% activas
        
        const [result] = await connection.execute(
            'INSERT INTO Aerolinea (nombre, codigo_iata, pais_origen, fecha_fundacion, activo) VALUES (?, ?, ?, ?, ?)',
            [aerolinea.nombre, aerolinea.codigo_iata, aerolinea.pais, fechaFundacion, activo]
        );
        
        ids.push(result.insertId);
    }
    
    return ids;
}

async function generarVuelos(connection, cantidad, idsAerolineas) {
    const ids = [];
    const estados = ['Programado', 'En Vuelo', 'Aterrizado', 'Cancelado'];
    
    for (let i = 0; i < cantidad; i++) {
        const idAerolinea = getRandomElement(idsAerolineas);
        const origen = getRandomElement(CIUDADES);
        let destino = getRandomElement(CIUDADES);
        
        while (destino === origen) {
            destino = getRandomElement(CIUDADES);
        }
        
        const numeroVuelo = Math.floor(Math.random() * 9000) + 1000;
        const fechaSalida = generarFechaHora(2024, 2024);
        
        const salidaDate = new Date(fechaSalida);
        const horasVuelo = Math.floor(Math.random() * 6) + 2;
        salidaDate.setHours(salidaDate.getHours() + horasVuelo);
        const fechaLlegada = salidaDate.toISOString().slice(0, 19).replace('T', ' ');
        
        const estado = getRandomElement(estados);
        const capacidad = generarCapacidad();
        const precio = generarPrecio();
        
        const [result] = await connection.execute(
            'INSERT INTO Vuelo (id_aerolinea, numero_vuelo, origen, destino, fecha_salida, fecha_llegada, estado, capacidad_asientos, precio_base) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [idAerolinea, numeroVuelo, origen, destino, fechaSalida, fechaLlegada, estado, capacidad, precio]
        );
        
        ids.push(result.insertId);
    }
    
    return ids;
}

async function generarReservaciones(connection, cantidad, idsVuelos) {
    const estados = ['Confirmada', 'Pendiente', 'Cancelada'];
    
    for (let i = 0; i < cantidad; i++) {
        const idVuelo = getRandomElement(idsVuelos);
        const nombre = getRandomElement(NOMBRES_PASAJEROS);
        const apellido = getRandomElement(APELLIDOS);
        const nombreCompleto = `${nombre} ${apellido}`;
        
        // Generar documento de identidad
        const tipoDoc = Math.random() > 0.5 ? 'DNI' : 'PASS';
        const numeroDoc = Math.floor(Math.random() * 90000000) + 10000000;
        const documento = `${tipoDoc}${numeroDoc}`;
        
        // Generar asiento
        const fila = Math.floor(Math.random() * 12);
        const columna = Math.floor(Math.random() * 30) + 1;
        const asiento = generarAsiento(fila, columna);
        
        const fechaReservacion = generarFechaHora(2024, 2024);
        const estado = getRandomElement(estados);
        
        const [vueloRows] = await connection.execute(
            'SELECT precio_base FROM Vuelo WHERE id_vuelo = ?',
            [idVuelo]
        );
        
        let precioTotal = 0;
        if (vueloRows.length > 0) {
            const variacion = Math.random() * 0.4 - 0.2; // -20% a +20%
            precioTotal = (parseFloat(vueloRows[0].precio_base) * (1 + variacion)).toFixed(2);
        }
        
        try {
            await connection.execute(
                'INSERT INTO Reservacion (id_vuelo, nombre_pasajero, documento_identidad, asiento, fecha_reservacion, estado, precio_total) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [idVuelo, nombreCompleto, documento, asiento, fechaReservacion, estado, precioTotal]
            );
        } catch (error) {
            console.log(`Error al insertar reservación: ${error.message}`);
        }
    }
}

async function main() {
    let connection;
    
    try {
        // Conectar a la base de datos
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Conectado a la base de datos MySQL - Vuelo');
        
        // Generar datos
        console.log('Generando aerolíneas...');
        const idsAerolineas = await generarAerolineas(connection);
        console.log(`Se generaron ${idsAerolineas.length} aerolíneas`);
        
        console.log('Generando vuelos...');
        const idsVuelos = await generarVuelos(connection, 200, idsAerolineas);
        console.log(`Se generaron ${idsVuelos.length} vuelos`);
        
        console.log('Generando reservaciones...');
        await generarReservaciones(connection, 500, idsVuelos);
        console.log(`Se generaron 500 reservaciones`);
        
        console.log('\nTodos los datos del sistema de vuelos han sido generados exitosamente');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        if (connection) {
            await connection.end();
            console.log('Conexión cerrada');
        }
    }
}

// Ejecutar el script
main();
