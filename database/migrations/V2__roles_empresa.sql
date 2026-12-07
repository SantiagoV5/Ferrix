ALTER TABLE usuarios.roles
    DROP CONSTRAINT IF EXISTS roles_nombre_check;

INSERT INTO usuarios.roles (nombre)
VALUES ('CLIENTE')
ON CONFLICT (nombre) DO NOTHING;

UPDATE usuarios.usuarios
SET rol_id = (SELECT id FROM usuarios.roles WHERE nombre = 'CLIENTE')
WHERE rol_id IN (
    SELECT id
    FROM usuarios.roles
    WHERE nombre IN ('VENDEDOR', 'EMPLEADO')
);

DELETE FROM usuarios.roles
WHERE nombre IN ('VENDEDOR', 'EMPLEADO');

ALTER TABLE usuarios.roles
    ADD CONSTRAINT roles_nombre_check
        CHECK (nombre IN ('ADMIN', 'CLIENTE'));
