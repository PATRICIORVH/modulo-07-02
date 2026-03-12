const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.PGHOST,
  port: process.env.PGPORT,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE
});

const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

// Función para validar RUT (formato básico)
function validarRUT(rut) {
  return typeof rut === 'string' && rut.length > 0 && rut.includes('-');
}

// Función para validar edad (numérica y mayor a 0)
function validarEdad(edad) {
  const edadNum = Number(edad);
  return !isNaN(edadNum) && edadNum > 0 && edadNum < 150;
}

// Función para leer el body de la solicitud
function leerBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (error) {
        reject('JSON inválido');
      }
    });
  });
}

async function processor(req, res) {
  const url = new URL(req.url, 'http://127.0.0.1:3000');

  if (req.method === 'OPTIONS') {
    res.writeHead(200, headers);
    return res.end();
  }

  // GET /clientes - Listar todos los clientes
  if (req.method === 'GET' && url.pathname === '/clientes') {
    try {
      const { rows } = await pool.query(
        'SELECT rut, nombre, edad FROM clientes ORDER BY nombre'
      );

      res.writeHead(200, headers);
      return res.end(JSON.stringify(rows));
    } catch (error) {
      console.error('Error en GET /clientes:', error);
      res.writeHead(500, headers);
      return res.end(JSON.stringify({
        error: 'Error al consultar clientes'
      }));
    }
  }

  // POST /clientes - Crear nuevo cliente
  if (req.method === 'POST' && url.pathname === '/clientes') {
    try {
      const body = await leerBody(req);
      const { rut, nombre, edad } = body;

      // Validar que los campos requeridos existan
      if (!rut || !nombre || !edad) {
        res.writeHead(400, headers);
        return res.end(JSON.stringify({
          error: 'Faltan campos requeridos: rut, nombre, edad'
        }));
      }

      // Validar RUT
      if (!validarRUT(rut)) {
        res.writeHead(400, headers);
        return res.end(JSON.stringify({
          error: 'RUT inválido. Debe incluir formato: ej. 12345678-9'
        }));
      }

      // Validar nombre
      if (typeof nombre !== 'string' || nombre.trim().length === 0) {
        res.writeHead(400, headers);
        return res.end(JSON.stringify({
          error: 'El nombre debe ser un texto válido'
        }));
      }

      // Validar edad
      if (!validarEdad(edad)) {
        res.writeHead(400, headers);
        return res.end(JSON.stringify({
          error: 'La edad debe ser un número entre 1 y 149'
        }));
      }

      // Insertar con consulta parametrizada
      try {
        const { rows } = await pool.query(
          'INSERT INTO clientes (rut, nombre, edad) VALUES ($1, $2, $3) RETURNING *',
          [rut, nombre.trim(), Number(edad)]
        );

        res.writeHead(201, headers);
        return res.end(JSON.stringify({
          mensaje: 'Cliente creado exitosamente',
          cliente: rows[0]
        }));
      } catch (dbError) {
        // Manejar error de llave duplicada (código 23505 en PostgreSQL)
        if (dbError.code === '23505') {
          res.writeHead(409, headers);
          return res.end(JSON.stringify({
            error: `El RUT ${rut} ya existe en la base de datos`
          }));
        }
        throw dbError;
      }
    } catch (error) {
      console.error('Error en POST /clientes:', error);
      res.writeHead(500, headers);
      return res.end(JSON.stringify({
        error: error.message || 'Error al crear cliente'
      }));
    }
  }

    // PUT /clientes/:rut - Modificar nombre de un cliente
  if (req.method === 'PUT' && url.pathname.startsWith('/clientes/')) {
    try {
      const rut = url.pathname.split('/')[2]; // Extrae el rut de la URL

      // Validar que el rut no esté vacío
      if (!rut || rut.trim().length === 0) {
        res.writeHead(400, headers);
        return res.end(JSON.stringify({
          error: 'RUT requerido en la URL'
        }));
      }

      const body = await leerBody(req);
      const { nombre } = body;

      // Validar que el nombre esté presente
      if (!nombre) {
        res.writeHead(400, headers);
        return res.end(JSON.stringify({
          error: 'El campo nombre es requerido'
        }));
      }

      // Validar nombre
      if (typeof nombre !== 'string' || nombre.trim().length === 0) {
        res.writeHead(400, headers);
        return res.end(JSON.stringify({
          error: 'El nombre debe ser un texto válido'
        }));
      }

      // Consultar si el cliente existe
      const { rows: clienteExistente } = await pool.query(
        'SELECT * FROM clientes WHERE rut = $1',
        [rut]
      );

      if (clienteExistente.length === 0) {
        res.writeHead(404, headers);
        return res.end(JSON.stringify({
          error: `Cliente con RUT ${rut} no encontrado`
        }));
      }

      // Actualizar el nombre con consulta parametrizada
      const { rows } = await pool.query(
        'UPDATE clientes SET nombre = $1 WHERE rut = $2 RETURNING *',
        [nombre.trim(), rut]
      );

      res.writeHead(200, headers);
      return res.end(JSON.stringify({
        mensaje: 'Cliente modificado exitosamente',
        cliente: rows[0]
      }));

    } catch (error) {
      console.error('Error en PUT /clientes/:rut:', error);
      res.writeHead(500, headers);
      return res.end(JSON.stringify({
        error: error.message || 'Error al modificar cliente'
      }));
    }
  }

    // DELETE /clientes/:rut - Eliminar un cliente
  if (req.method === 'DELETE' && url.pathname.startsWith('/clientes/')) {
    try {
      const rut = url.pathname.split('/')[2]; // Extrae el rut de la URL

      // Validar que el rut no esté vacío
      if (!rut || rut.trim().length === 0) {
        res.writeHead(400, headers);
        return res.end(JSON.stringify({
          error: 'RUT requerido en la URL'
        }));
      }

      // Consultar si el cliente existe
      const { rows: clienteExistente } = await pool.query(
        'SELECT * FROM clientes WHERE rut = $1',
        [rut]
      );

      if (clienteExistente.length === 0) {
        res.writeHead(404, headers);
        return res.end(JSON.stringify({
          error: `Cliente con RUT ${rut} no encontrado`
        }));
      }

      // Eliminar con consulta parametrizada
      const { rows } = await pool.query(
        'DELETE FROM clientes WHERE rut = $1 RETURNING *',
        [rut]
      );

      res.writeHead(200, headers);
      return res.end(JSON.stringify({
        mensaje: 'Cliente eliminado exitosamente',
        clienteEliminado: rows[0]
      }));

    } catch (error) {
      console.error('Error en DELETE /clientes/:rut:', error);
      res.writeHead(500, headers);
      return res.end(JSON.stringify({
        error: error.message || 'Error al eliminar cliente'
      }));
    }
  }

  // Ruta no encontrada
  res.writeHead(404, headers);
  res.end(JSON.stringify({
    error: 'Ruta no encontrada'
  }));
}


module.exports = processor;
