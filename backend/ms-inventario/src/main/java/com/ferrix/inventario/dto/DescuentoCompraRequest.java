package com.ferrix.inventario.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.List;

public record DescuentoCompraRequest(
        @NotNull @Positive Long compraId,
        @NotEmpty List<@NotNull @Valid Item> items) {

    public record Item(@NotNull @Positive Long productoId, @NotNull @Positive Integer cantidad) {
    }
}
