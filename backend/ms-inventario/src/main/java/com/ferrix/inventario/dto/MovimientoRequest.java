package com.ferrix.inventario.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record MovimientoRequest(
        @NotNull @Positive Integer cantidad,
        @NotBlank @Size(max = 255) String motivo) {
}
