package com.ferrix.compras.client;

import java.math.BigDecimal;

public record ProductoCatalogo(Long id, String referencia, String nombre, BigDecimal precio, boolean activo) {
}
