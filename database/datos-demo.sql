-- Datos de demostración: categorías, productos y existencias.
-- Las tablas las crea cada microservicio al arrancar, así que este script se ejecuta con el sistema
-- ya levantado (ver README). Se puede ejecutar varias veces: no duplica ni pisa datos existentes.

CREATE TEMP TABLE demo_categorias (orden int, nombre text, descripcion text);
INSERT INTO demo_categorias VALUES
    (1, 'Herramientas', 'Herramientas manuales y eléctricas'),
    (2, 'Pinturas', 'Pinturas, brochas y accesorios'),
    (3, 'Electricidad', 'Iluminación y material eléctrico'),
    (4, 'Construcción', 'Materiales para obra');

-- categoria es el orden de demo_categorias; cantidad y minimo son las existencias iniciales
CREATE TEMP TABLE demo_productos
    (referencia text, nombre text, descripcion text, precio numeric, imagen_url text, categoria int, cantidad int, minimo int);
INSERT INTO demo_productos VALUES
    ('FER-001', 'Taladro percutor 750 W', 'Velocidad variable y reversa. Incluye mango auxiliar y tope de profundidad.', 189900, '/productos/taladro.svg', 1, 12, 3),
    ('FER-002', 'Martillo de uña 16 oz', 'Cabeza de acero forjado y mango con agarre antideslizante.', 34900, '/productos/martillo.svg', 1, 40, 10),
    ('FER-003', 'Destornillador de estrella 6"', 'Punta magnética PH2.', 12900, '/productos/destornillador.svg', 1, 3, 5),
    ('FER-004', 'Flexómetro de 5 m', 'Cinta de 25 mm con freno y gancho magnético.', 21900, '/productos/flexometro.svg', 1, 25, 5),
    ('FER-005', 'Vinilo blanco, 1 galón', 'Pintura lavable para interiores. Rinde hasta 40 m² por mano.', 64900, '/productos/pintura.svg', 2, 18, 6),
    ('FER-006', 'Brocha de 3"', 'Cerdas sintéticas para pinturas a base de agua o aceite.', 9900, '/productos/brocha.svg', 2, 60, 10),
    ('FER-007', 'Bombillo LED 9 W', 'Luz blanca, equivale a 60 W. Rosca E27.', 7900, '/productos/bombillo.svg', 3, 120, 20),
    ('FER-008', 'Cemento gris, 50 kg', 'Uso general para concretos, morteros y pegas.', 36500, '/productos/cemento.svg', 4, 0, 10);

INSERT INTO productos.categorias (nombre, descripcion, activa)
SELECT nombre, descripcion, true FROM demo_categorias ORDER BY orden
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO productos.productos (referencia, nombre, descripcion, precio, activo, imagen_url, categoria_id)
SELECT p.referencia, p.nombre, p.descripcion, p.precio, true, p.imagen_url, c.id
FROM demo_productos p
JOIN demo_categorias dc ON dc.orden = p.categoria
JOIN productos.categorias c ON c.nombre = dc.nombre
ORDER BY p.referencia
ON CONFLICT (referencia) DO NOTHING;

INSERT INTO inventario.inventarios (producto_id, cantidad, stock_minimo, version, actualizado_en)
SELECT pr.id, p.cantidad, p.minimo, 0, now()
FROM demo_productos p
JOIN productos.productos pr ON pr.referencia = p.referencia
ON CONFLICT (producto_id) DO NOTHING;

-- Solo para inventarios que aún no tienen ningún movimiento
INSERT INTO inventario.movimientos_inventario
    (inventario_id, tipo, cantidad, cantidad_anterior, cantidad_resultante, motivo, fecha)
SELECT inv.id, 'ENTRADA', inv.cantidad, 0, inv.cantidad, 'Inventario inicial', now()
FROM inventario.inventarios inv
LEFT JOIN inventario.movimientos_inventario m ON m.inventario_id = inv.id
WHERE inv.cantidad > 0 AND m.inventario_id IS NULL;

DROP TABLE demo_productos;
DROP TABLE demo_categorias;
