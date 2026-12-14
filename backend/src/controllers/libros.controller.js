import pool from '../config/db.js'

// GET /api/libros o /api/libros?q'soledad'
export const obtenerLibros = async (req, res) => {
    const { q } = req.query;

    try {
        if (q && q.trim()) {
            const termino = `%${q.trim()}%`;
            const resultado = await pool.query(
                `SELECT * FROM libros
                WHERE titulo ILIKE $1
                OR autores ILIKE $1
                OR categoria ILIKE $1
                OR isbn_10 ILIKE $1
                OR isbn_13 ILIKE $1
                ORDER BY titulo ASC`,
                [termino]
            );
            return res.status(200).json(resultado.rows);
        }
        const resultado = await pool.query('SELECT * FROM libros ORDER BY id_libro ASC');
        res.status(200).json(resultado.rows);
    } catch (error) {
        console.error('Error al obtener los libros:', error.message);
        res.status(500).json({ mensaje: 'Error interno al consultar los libros' });
    }  
};

// GET /api/libros/:id
export const obtenerLibroPorId = async (req, res) => {
    const { id } = req.params;
    try {
        const resultado = await pool.query('SELECT * FROM libros WHERE id_libro = $1', [id]);
        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Libro no encontrado' })
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        console.error('Error al obtener el libro:', error.message);
        res.status(500).json({ mensaje: 'Error interno al consultar los libros' });
    }  
};


// POST api/libros
export const crearLibro = async (req, res) => {
    const { titulo, isbn_10, isbn_13, subtitulo, autores, categoria, 
        descripcion, anio_publicacion, editorial, no_paginas, edicion } = req.body;

    if (!titulo?.trim() || !autores?.trim() || !categoria?.trim()) {
        return res.status(400).json({ mensaje: "Los campos titulo, autores y categoria son obligatorios"})
    }

    try {
        const resultado = await pool.query(
            `INSERT INTO libros (titulo, isbn_10, isbn_13, subtitulo, autores, categoria, descripcion, anio_publicacion, editorial, no_paginas, edicion) VALUES 
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
            RETURNING *`,
            [
                titulo.trim(), isbn_10?.trim() || null, isbn_13?.trim() || null, subtitulo?.trim() || null, autores.trim(),
                categoria.trim(), descripcion?.trim() || null, anio_publicacion ?? null, editorial?.trim() || null,
                no_paginas ?? null, edicion?.trim() || null 
            ]
        );
        res.status(201).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === '23514') {
            return res.status(400).json({ mensaje: 'El número de páginas o el año de publicación no son válidos' });
        }
        if (error.code === '23505') {
            return res.status(409).json({ mensaje: 'Ya existe un libro con el mismo ISBN' });
        }
        console.error('Error al crear el libro:', error.message);
        res.status(500).json({ mensaje: 'Error interno al crear el libro' })
    }
};

// PUT /api/libros/:id
export const actualizarLibro = async (req, res) => {
    const { id } = req.params;
    const { titulo, isbn_10, isbn_13, subtitulo, autores, categoria, descripcion, 
            anio_publicacion, editorial, no_paginas, edicion } = req.body;

    if (!titulo?.trim() || !autores?.trim() || !categoria?.trim()) {
        return res.status(400).json({ mensaje: "Los campos titulo, autores y categoria son obligatorios"})
    }

    try {
        const resultado = await pool.query(
            `UPDATE libros SET titulo = $1, isbn_10 = $2, isbn_13 = $3, subtitulo = $4, autores = $5,
            categoria = $6, descripcion = $7, anio_publicacion = $8, editorial = $9, no_paginas = $10, edicion = $11
            WHERE id_libro = $12 RETURNING *`,
            [
                titulo.trim(), isbn_10?.trim() || null, isbn_13?.trim() || null, subtitulo?.trim() || null, autores.trim(),
                categoria.trim(), descripcion?.trim() || null, anio_publicacion ?? null, editorial?.trim() || null,
                no_paginas ?? null, edicion?.trim() || null, id
            ]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Libro no encontrado'});
        }
        
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ mensaje: 'Ya existe otro libro con el mismo ISBN' });
        }
        if (error.code === '23514') {
            return res.status(400).json({ mensaje: 'El número de páginas o el año de publicación no son válidos' });
        }
        console.error('Error al actualizar el libro:', error.message);
        res.status(500).json({ mensaje: 'Error interno al actualizar el libro' });
    }
};

// DELETE /api/libros/:id
export const eliminarLibro = async (req, res) => {
    const { id } = req.params;

    try {
        const resultado = await pool.query(
            'DELETE FROM libros WHERE id_libro = $1 RETURNING *',
            [id]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({ mensaje: 'Libro no encontrado'});
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        if(error.code === '23503'){
            return res.status(409).json({ mensaje: 'Existen ejemplares asociados a este libro' });
        }
        console.error('Error al borrar el libro:', error.message);
        res.status(500).json({ mensaje: 'Error interno al borrar el libro' });
    }
};
