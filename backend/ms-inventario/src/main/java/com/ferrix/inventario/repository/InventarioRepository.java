package com.ferrix.inventario.repository;

import com.ferrix.inventario.entity.Inventario;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface InventarioRepository extends JpaRepository<Inventario, Long> {

    Optional<Inventario> findByProductoId(Long productoId);

    boolean existsByProductoId(Long productoId);

    List<Inventario> findAllByOrderByIdAsc();

    List<Inventario> findByCantidadOrderByIdAsc(int cantidad);

    @Query("select i from Inventario i where i.cantidad > 0 and i.cantidad <= i.stockMinimo order by i.id")
    List<Inventario> buscarStockBajo();

    List<Inventario> findByProductoIdIn(Collection<Long> productoIds);

    // Las operaciones que cambian el stock bloquean la fila: las simultaneas esperan su turno en vez de fallar
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from Inventario i where i.productoId = :productoId")
    Optional<Inventario> bloquearPorProducto(@Param("productoId") Long productoId);

    // Siempre en el mismo orden, para que dos compras con productos en comun no se bloqueen entre si
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from Inventario i where i.productoId in :productoIds order by i.productoId")
    List<Inventario> bloquearPorProductos(@Param("productoIds") Collection<Long> productoIds);
}
