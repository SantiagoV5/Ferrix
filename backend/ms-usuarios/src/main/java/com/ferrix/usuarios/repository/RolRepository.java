package com.ferrix.usuarios.repository;

import com.ferrix.usuarios.entity.NombreRol;
import com.ferrix.usuarios.entity.Rol;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public class RolRepository {

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public Rol save(Rol rol) {
        if (rol.getId() == null) {
            entityManager.persist(rol);
            return rol;
        }
        return entityManager.merge(rol);
    }

    @Transactional(readOnly = true)
    public Optional<Rol> findById(Long id) {
        return Optional.ofNullable(entityManager.find(Rol.class, id));
    }

    @Transactional(readOnly = true)
    public List<Rol> findAll() {
        return entityManager.createQuery("select rol from Rol rol", Rol.class)
                .getResultList();
    }

    @Transactional(readOnly = true)
    public Optional<Rol> findByNombre(NombreRol nombre) {
        return entityManager.createQuery(
                        "select rol from Rol rol where rol.nombre = :nombre", Rol.class)
                .setParameter("nombre", nombre)
                .getResultList()
                .stream()
                .findFirst();
    }
}
