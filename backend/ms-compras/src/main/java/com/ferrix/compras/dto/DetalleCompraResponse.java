package com.ferrix.compras.dto;

import java.math.BigDecimal;

public record DetalleCompraResponse(
        Long productoId,
        String referencia,
        String nombreProducto,
        BigDecimal precioUnitario,
        int cantidad,
        BigDecimal subtotal) {
}
