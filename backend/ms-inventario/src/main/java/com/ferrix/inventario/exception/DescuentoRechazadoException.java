package com.ferrix.inventario.exception;

public class DescuentoRechazadoException extends RuntimeException {

    private final Long productoId;
    private final int disponibles;

    public DescuentoRechazadoException(Long productoId, int disponibles) {
        super("Stock insuficiente para el producto con ID " + productoId + ": hay " + disponibles
                + " unidades disponibles");
        this.productoId = productoId;
        this.disponibles = disponibles;
    }

    public Long getProductoId() {
        return productoId;
    }

    public int getDisponibles() {
        return disponibles;
    }
}
