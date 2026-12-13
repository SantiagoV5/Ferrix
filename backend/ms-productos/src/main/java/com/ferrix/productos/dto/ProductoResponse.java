package com.ferrix.productos.dto;

import java.math.BigDecimal;

public record ProductoResponse(
        Long id,
        String referencia,
        String nombre,
        String descripcion,
        BigDecimal precio,
        boolean activo,
        String imagenUrl,
        Long categoriaId,
        String categoriaNombre) {
}
