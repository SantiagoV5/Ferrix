-- Datos de demostración: categorías, productos y existencias.
-- Las tablas las crea cada microservicio al arrancar, así que este script se ejecuta con el sistema
-- ya levantado (ver README). Se puede ejecutar varias veces: no duplica ni pisa datos existentes.

INSERT INTO productos.categorias (nombre, descripcion, activa) VALUES
    ('Herramientas', 'Herramientas manuales y eléctricas', true),
    ('Pinturas', 'Pinturas, brochas y accesorios', true),
    ('Electricidad', 'Iluminación y material eléctrico', true),
    ('Construcción', 'Materiales para obra', true)
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO productos.productos (referencia, nombre, descripcion, precio, activo, imagen_url, categoria_id)
SELECT p.referencia, p.nombre, p.descripcion, p.precio, true, p.imagen_url, c.id
FROM (VALUES
    ('FER-001', 'Taladro percutor 750 W', 'Velocidad variable y reversa. Incluye mango auxiliar y tope de profundidad.', 189900, '/productos/taladro.svg', 'Herramientas'),
    ('FER-002', 'Martillo de uña 16 oz', 'Cabeza de acero forjado y mango con agarre antideslizante.', 34900, '/productos/martillo.svg', 'Herramientas'),
    ('FER-003', 'Destornillador de estrella 6"', 'Punta magnética PH2.', 12900, '/productos/destornillador.svg', 'Herramientas'),
    ('FER-004', 'Flexómetro de 5 m', 'Cinta de 25 mm con freno y gancho magnético.', 21900, '/productos/flexometro.svg', 'Herramientas'),
    ('FER-005', 'Vinilo blanco, 1 galón', 'Pintura lavable para interiores. Rinde hasta 40 m² por mano.', 64900, '/productos/pintura.svg', 'Pinturas'),
    ('FER-006', 'Brocha de 3"', 'Cerdas sintéticas para pinturas a base de agua o aceite.', 9900, '/productos/brocha.svg', 'Pinturas'),
    ('FER-007', 'Bombillo LED 9 W', 'Luz blanca, equivale a 60 W. Rosca E27.', 7900, '/productos/bombillo.svg', 'Electricidad'),
    ('FER-008', 'Cemento gris, 50 kg', 'Uso general para concretos, morteros y pegas.', 36500, '/productos/cemento.svg', 'Construcción')
) AS p(referencia, nombre, descripcion, precio, imagen_url, categoria)
JOIN productos.categorias c ON c.nombre = p.categoria
ORDER BY p.referencia
ON CONFLICT (referencia) DO NOTHING;

INSERT INTO inventario.inventarios (producto_id, cantidad, stock_minimo, version, actualizado_en)
SELECT pr.id, i.cantidad, i.minimo, 0, now()
FROM (VALUES
    ('FER-001', 12, 3), ('FER-002', 40, 10), ('FER-003', 3, 5), ('FER-004', 25, 5),
    ('FER-005', 18, 6), ('FER-006', 60, 10), ('FER-007', 120, 20), ('FER-008', 0, 10)
) AS i(referencia, cantidad, minimo)
JOIN productos.productos pr ON pr.referencia = i.referencia
ON CONFLICT (producto_id) DO NOTHING;

INSERT INTO inventario.movimientos_inventario
    (inventario_id, tipo, cantidad, cantidad_anterior, cantidad_resultante, motivo, fecha)
SELECT inv.id, 'ENTRADA', inv.cantidad, 0, inv.cantidad, 'Inventario inicial', now()
FROM inventario.inventarios inv
WHERE inv.cantidad > 0
  AND NOT EXISTS (SELECT 1 FROM inventario.movimientos_inventario m WHERE m.inventario_id = inv.id);
