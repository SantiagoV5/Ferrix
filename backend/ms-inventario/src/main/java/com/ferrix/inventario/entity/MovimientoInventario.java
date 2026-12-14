package com.ferrix.inventario.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "movimientos_inventario")
public class MovimientoInventario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "inventario_id", nullable = false)
    private Inventario inventario;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoMovimiento tipo;

    @Column(nullable = false)
    private int cantidad;

    @Column(name = "cantidad_anterior", nullable = false)
    private int cantidadAnterior;

    @Column(name = "cantidad_resultante", nullable = false)
    private int cantidadResultante;

    @Column(nullable = false, length = 255)
    private String motivo;

    @Column(nullable = false, updatable = false)
    private Instant fecha;

    protected MovimientoInventario() {
    }

    public MovimientoInventario(
            Inventario inventario,
            TipoMovimiento tipo,
            int cantidad,
            int cantidadAnterior,
            int cantidadResultante,
            String motivo) {
        this.inventario = inventario;
        this.tipo = tipo;
        this.cantidad = cantidad;
        this.cantidadAnterior = cantidadAnterior;
        this.cantidadResultante = cantidadResultante;
        this.motivo = motivo;
    }

    @PrePersist
    void registrarFecha() {
        fecha = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public Inventario getInventario() {
        return inventario;
    }

    public TipoMovimiento getTipo() {
        return tipo;
    }

    public int getCantidad() {
        return cantidad;
    }

    public int getCantidadAnterior() {
        return cantidadAnterior;
    }

    public int getCantidadResultante() {
        return cantidadResultante;
    }

    public String getMotivo() {
        return motivo;
    }

    public Instant getFecha() {
        return fecha;
    }
}
