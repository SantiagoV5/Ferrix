package com.ferrix.inventario.dto;

import java.time.Instant;

public record MovimientoResponse(
        Long id,
        Long productoId,
        String tipo,
        int cantidad,
        int cantidadAnterior,
        int cantidadResultante,
        String motivo,
        Instant fecha) {
}
