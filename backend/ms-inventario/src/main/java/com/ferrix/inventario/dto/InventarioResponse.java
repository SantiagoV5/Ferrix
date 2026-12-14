package com.ferrix.inventario.dto;

import java.time.Instant;

public record InventarioResponse(
        Long id,
        Long productoId,
        int cantidad,
        int stockMinimo,
        String estado,
        Instant actualizadoEn) {
}
