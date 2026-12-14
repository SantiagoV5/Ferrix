package com.ferrix.inventario.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

public record InventarioRequest(
        @NotNull @Positive Long productoId,
        @NotNull @PositiveOrZero Integer cantidadInicial,
        @NotNull @PositiveOrZero Integer stockMinimo) {
}
