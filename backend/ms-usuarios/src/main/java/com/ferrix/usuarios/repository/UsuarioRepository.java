package com.ferrix.usuarios.repository;

import com.ferrix.usuarios.entity.Usuario;
import com.ferrix.usuarios.entity.NombreRol;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public class UsuarioRepository {

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public Usuario save(Usuario usuario) {
        if (usuario.getId() == null) {
            entityManager.persist(usuario);
            return usuario;
        }
        return entityManager.merge(usuario);
    }

    @Transactional(readOnly = true)
    public Optional<Usuario> findById(Long id) {
        return Optional.ofNullable(entityManager.find(Usuario.class, id));
    }

    @Transactional(readOnly = true)
    public List<Usuario> findAll() {
        return entityManager.createQuery("select usuario from Usuario usuario", Usuario.class)
                .getResultList();
    }

    @Transactional(readOnly = true)
    public Optional<Usuario> findByCorreo(String correo) {
        return entityManager.createQuery(
                        "select usuario from Usuario usuario where lower(usuario.correo) = lower(:correo) order by usuario.id",
                        Usuario.class)
                .setParameter("correo", correo)
                .setMaxResults(1)
                .getResultList()
                .stream()
                .findFirst();
    }

    @Transactional(readOnly = true)
    public boolean existsByCorreo(String correo) {
        Long cantidad = entityManager.createQuery(
                        "select count(usuario) from Usuario usuario where lower(usuario.correo) = lower(:correo)", Long.class)
                .setParameter("correo", correo)
                .getSingleResult();

        return cantidad > 0;
    }

    @Transactional(readOnly = true)
    public boolean existsByRolNombre(NombreRol nombreRol) {
        Long cantidad = entityManager.createQuery(
                        "select count(usuario) from Usuario usuario where usuario.rol.nombre = :nombreRol", Long.class)
                .setParameter("nombreRol", nombreRol)
                .getSingleResult();

        return cantidad > 0;
    }

    @Transactional(readOnly = true)
    public long contarActivosPorRol(NombreRol nombreRol) {
        return entityManager.createQuery(
                        "select count(usuario) from Usuario usuario"
                                + " where usuario.activo = true and usuario.rol.nombre = :nombreRol", Long.class)
                .setParameter("nombreRol", nombreRol)
                .getSingleResult();
    }
}
