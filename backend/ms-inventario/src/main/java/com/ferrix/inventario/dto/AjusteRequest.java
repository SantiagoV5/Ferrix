package com.ferrix.inventario.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record AjusteRequest(
        @NotNull @PositiveOrZero Integer cantidadReal,
        @NotBlank @Size(max = 255) String motivo) {
}
