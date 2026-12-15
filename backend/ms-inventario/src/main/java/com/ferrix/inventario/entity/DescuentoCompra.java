package com.ferrix.inventario.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;

// Deja constancia de las compras ya descontadas para no descontarlas dos veces si se reintenta la solicitud
@Entity
@Table(name = "descuentos_compra")
public class DescuentoCompra {

    @Id
    @Column(name = "compra_id")
    private Long compraId;

    @Column(nullable = false, updatable = false)
    private Instant fecha;

    protected DescuentoCompra() {
    }

    public DescuentoCompra(Long compraId) {
        this.compraId = compraId;
    }

    @PrePersist
    void registrarFecha() {
        fecha = Instant.now();
    }
}
