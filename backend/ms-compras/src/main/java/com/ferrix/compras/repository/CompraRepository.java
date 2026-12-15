package com.ferrix.compras.repository;

import com.ferrix.compras.entity.Compra;
import com.ferrix.compras.entity.EstadoCompra;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface CompraRepository extends JpaRepository<Compra, Long> {

    @EntityGraph(attributePaths = "detalles")
    Optional<Compra> findConDetallesById(Long id);

    @EntityGraph(attributePaths = "detalles")
    List<Compra> findAllByOrderByIdDesc();

    @EntityGraph(attributePaths = "detalles")
    List<Compra> findByUsuarioIdOrderByIdDesc(Long usuarioId);

    @EntityGraph(attributePaths = "detalles")
    List<Compra> findByEstadoAndCreadaEnBeforeOrderByIdAsc(EstadoCompra estado, Instant limite);
}
