package com.ferrix.compras.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CompraRequest(
        @NotEmpty @Size(max = 50) List<@NotNull @Valid ItemCompraRequest> items) {
}
