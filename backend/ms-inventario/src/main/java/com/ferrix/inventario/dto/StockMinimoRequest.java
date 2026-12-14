package com.ferrix.inventario.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record StockMinimoRequest(@NotNull @PositiveOrZero Integer stockMinimo) {
}
