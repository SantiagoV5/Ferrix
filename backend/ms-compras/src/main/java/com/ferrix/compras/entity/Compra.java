package com.ferrix.compras.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "compras", indexes = @Index(name = "idx_compras_usuario", columnList = "usuario_id"))
public class Compra {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Identificador del comprador en ms-usuarios (sin llave foranea entre microservicios)
    @Column(name = "usuario_id", nullable = false, updatable = false)
    private Long usuarioId;

    @Column(name = "correo_comprador", nullable = false, updatable = false, length = 150)
    private String correoComprador;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoCompra estado = EstadoCompra.PENDIENTE;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal total = BigDecimal.ZERO;

    @Column(name = "motivo_rechazo", length = 255)
    private String motivoRechazo;

    @Column(name = "creada_en", nullable = false, updatable = false)
    private Instant creadaEn;

    @Version
    private Long version;

    @OneToMany(mappedBy = "compra", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    private List<DetalleCompra> detalles = new ArrayList<>();

    protected Compra() {
    }

    public Compra(Long usuarioId, String correoComprador) {
        this.usuarioId = usuarioId;
        this.correoComprador = correoComprador;
    }

    @PrePersist
    void registrarCreacion() {
        creadaEn = Instant.now();
    }

    public void agregarDetalle(
            Long productoId, String referencia, String nombreProducto, BigDecimal precioUnitario, int cantidad) {
        DetalleCompra detalle =
                new DetalleCompra(this, productoId, referencia, nombreProducto, precioUnitario, cantidad);
        detalles.add(detalle);
        total = total.add(detalle.getSubtotal());
    }

    public void confirmar() {
        estado = EstadoCompra.CONFIRMADA;
    }

    public void rechazar(String motivo) {
        estado = EstadoCompra.RECHAZADA;
        motivoRechazo = motivo.length() > 255 ? motivo.substring(0, 255) : motivo;
    }

    public Long getId() {
        return id;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    public String getCorreoComprador() {
        return correoComprador;
    }

    public EstadoCompra getEstado() {
        return estado;
    }

    public BigDecimal getTotal() {
        return total;
    }

    public String getMotivoRechazo() {
        return motivoRechazo;
    }

    public Instant getCreadaEn() {
        return creadaEn;
    }

    public List<DetalleCompra> getDetalles() {
        return detalles;
    }
}
