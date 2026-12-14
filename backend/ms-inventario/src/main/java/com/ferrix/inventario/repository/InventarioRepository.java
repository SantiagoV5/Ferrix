package com.ferrix.inventario.repository;

import com.ferrix.inventario.entity.Inventario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface InventarioRepository extends JpaRepository<Inventario, Long> {

    Optional<Inventario> findByProductoId(Long productoId);

    boolean existsByProductoId(Long productoId);

    List<Inventario> findAllByOrderByIdAsc();

    List<Inventario> findByCantidadOrderByIdAsc(int cantidad);

    @Query("select i from Inventario i where i.cantidad > 0 and i.cantidad <= i.stockMinimo order by i.id")
    List<Inventario> buscarStockBajo();
}
