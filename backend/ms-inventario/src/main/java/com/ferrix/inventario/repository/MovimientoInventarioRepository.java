package com.ferrix.inventario.repository;

import com.ferrix.inventario.entity.MovimientoInventario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MovimientoInventarioRepository extends JpaRepository<MovimientoInventario, Long> {

    List<MovimientoInventario> findByInventario_IdOrderByFechaDescIdDesc(Long inventarioId);
}
