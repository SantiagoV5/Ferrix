package com.ferrix.compras.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record CompraResponse(
        Long id,
        Long usuarioId,
        String correoComprador,
        String estado,
        BigDecimal total,
        String motivoRechazo,
        Instant creadaEn,
        List<DetalleCompraResponse> detalles) {
}
