package com.ferrix.compras.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ItemCompraRequest(
        @NotNull @Positive Long productoId,
        @NotNull @Positive @Max(1000) Integer cantidad) {
}
