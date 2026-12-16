-- Datos de demostración ampliados: 6 categorías, 25 productos con imagen y existencias.
-- Incluye los productos de datos-demo.sql, así que se usa en su lugar (no hace falta ejecutar ambos).
-- Las tablas las crea cada microservicio al arrancar: ejecútalo con el sistema ya levantado (ver README).
-- Se puede ejecutar varias veces: no duplica ni pisa datos existentes.

-- Producto de prueba FER-001 creado a mano sin imagen: se completa con los datos de demostración
UPDATE productos.productos
SET nombre = 'Taladro percutor 750 W',
    descripcion = 'Velocidad variable y reversa. Incluye mango auxiliar y tope de profundidad.',
    precio = 189900,
    imagen_url = '/productos/taladro.svg'
WHERE referencia = 'FER-001' AND imagen_url IS NULL;

CREATE TEMP TABLE demo_categorias (orden int, nombre text, descripcion text);
INSERT INTO demo_categorias VALUES
    (1, 'Herramientas', 'Herramientas manuales y eléctricas'),
    (2, 'Pinturas', 'Pinturas, brochas y accesorios'),
    (3, 'Electricidad', 'Iluminación y material eléctrico'),
    (4, 'Construcción', 'Materiales para obra'),
    (5, 'Plomería', 'Tuberías, grifería y accesorios'),
    (6, 'Seguridad', 'Protección personal y cerraduras');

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
    ('FER-008', 'Cemento gris, 50 kg', 'Uso general para concretos, morteros y pegas.', 36500, '/productos/cemento.svg', 4, 0, 10),
    ('FER-009', 'Serrucho de 20"', 'Hoja de acero templado con dientes endurecidos y mango de madera.', 39900, '/productos/sierra.svg', 1, 15, 4),
    ('FER-010', 'Alicate universal 8"', 'Acero al carbono con mangos aislados. Corta y sujeta.', 27900, '/productos/alicate.svg', 1, 22, 5),
    ('FER-011', 'Llave ajustable 10"', 'Mordaza de apertura hasta 30 mm y mango ergonómico.', 32900, '/productos/llave.svg', 1, 18, 5),
    ('FER-012', 'Nivel de burbuja 60 cm', 'Perfil de aluminio con tres burbujas y base imantada.', 24900, '/productos/nivel.svg', 1, 4, 6),
    ('FER-013', 'Rodillo para pintura 9"', 'Felpa media con mango y bandeja compatible.', 18900, '/productos/rodillo.svg', 2, 30, 8),
    ('FER-014', 'Esmalte sintético negro, 1/4 de galón', 'Acabado brillante para metal y madera. Secado rápido.', 38900, '/productos/pintura.svg', 2, 14, 5),
    ('FER-015', 'Cinta de enmascarar 48 mm', 'Rollo de 40 m. Se retira sin dejar residuos.', 8500, '/productos/cinta-enmascarar.svg', 2, 80, 15),
    ('FER-016', 'Cable THHN calibre 12, rollo de 100 m', 'Cobre con aislamiento termoplástico para instalaciones residenciales.', 189000, '/productos/cable.svg', 3, 7, 3),
    ('FER-017', 'Extensión eléctrica de 5 m', 'Cuatro tomas con cable calibre 16 y protección contra sobrecarga.', 29900, '/productos/extension.svg', 3, 35, 8),
    ('FER-018', 'Cinta aislante negra', 'Rollo de 18 mm x 10 m. Aislamiento hasta 600 V.', 4900, '/productos/cinta.svg', 3, 150, 30),
    ('FER-019', 'Ladrillo tolete', 'Arcilla cocida de 3 huecos para muros divisorios.', 1200, '/productos/ladrillo.svg', 4, 500, 100),
    ('FER-020', 'Arena de peña, bulto de 40 kg', 'Para mezclas de mortero, pega y repello.', 9500, '/productos/cemento.svg', 4, 60, 15),
    ('FER-021', 'Tubo PVC sanitario de 3" x 6 m', 'Para desagües y ventilación. Se une con soldadura PVC.', 48900, '/productos/tuberia.svg', 5, 20, 5),
    ('FER-022', 'Grifo para lavamanos', 'Cuerpo cromado con acabado brillante y aireador.', 56900, '/productos/grifo.svg', 5, 9, 3),
    ('FER-023', 'Candado de seguridad 40 mm', 'Cuerpo en latón y arco de acero endurecido. Incluye dos llaves.', 19900, '/productos/candado.svg', 6, 45, 10),
    ('FER-024', 'Casco de seguridad amarillo', 'Casquete resistente a impactos con suspensión ajustable.', 17900, '/productos/casco.svg', 6, 8, 10),
    ('FER-025', 'Tornillos para drywall, caja de 100', 'Punta de broca de 1 1/4" para láminas de yeso.', 14900, '/productos/tornillos.svg', 4, 70, 20);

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
