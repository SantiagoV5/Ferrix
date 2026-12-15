package com.ferrix.inventario.service;

import com.ferrix.inventario.dto.AjusteRequest;
import com.ferrix.inventario.dto.MovimientoRequest;
import com.ferrix.inventario.dto.MovimientoResponse;
import com.ferrix.inventario.entity.Inventario;
import com.ferrix.inventario.entity.MovimientoInventario;
import com.ferrix.inventario.entity.TipoMovimiento;
import com.ferrix.inventario.exception.ConflictoException;
import com.ferrix.inventario.repository.InventarioRepository;
import com.ferrix.inventario.repository.MovimientoInventarioRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class MovimientoService {

    private final InventarioRepository inventarioRepository;
    private final MovimientoInventarioRepository movimientoRepository;

    public MovimientoService(
            InventarioRepository inventarioRepository,
            MovimientoInventarioRepository movimientoRepository) {
        this.inventarioRepository = inventarioRepository;
        this.movimientoRepository = movimientoRepository;
    }

    public MovimientoResponse registrarEntrada(Long productoId, MovimientoRequest request) {
        Inventario inventario = bloquear(productoId);
        long nuevaCantidad = (long) inventario.getCantidad() + request.cantidad();
        if (nuevaCantidad > Integer.MAX_VALUE) {
            throw new ConflictoException("La cantidad supera el maximo permitido");
        }
        return aplicar(inventario, TipoMovimiento.ENTRADA, request.cantidad(), (int) nuevaCantidad,
                request.motivo());
    }

    public MovimientoResponse registrarSalida(Long productoId, MovimientoRequest request) {
        Inventario inventario = bloquear(productoId);
        if (request.cantidad() > inventario.getCantidad()) {
            throw new ConflictoException(
                    "Stock insuficiente: hay " + inventario.getCantidad() + " unidades disponibles");
        }
        return aplicar(inventario, TipoMovimiento.SALIDA, request.cantidad(),
                inventario.getCantidad() - request.cantidad(), request.motivo());
    }

    public MovimientoResponse registrarAjuste(Long productoId, AjusteRequest request) {
        return aplicar(bloquear(productoId), TipoMovimiento.AJUSTE, request.cantidadReal(),
                request.cantidadReal(), request.motivo());
    }

    @Transactional(readOnly = true)
    public List<MovimientoResponse> historial(Long productoId) {
        Inventario inventario = obtener(productoId);
        return movimientoRepository.findByInventario_IdOrderByFechaDescIdDesc(inventario.getId()).stream()
                .map(this::aRespuesta)
                .toList();
    }

    private MovimientoResponse aplicar(
            Inventario inventario, TipoMovimiento tipo, int cantidad, int nuevaCantidad, String motivo) {
        int cantidadAnterior = inventario.getCantidad();
        inventario.setCantidad(nuevaCantidad);
        inventarioRepository.saveAndFlush(inventario);
        MovimientoInventario movimiento = movimientoRepository.save(new MovimientoInventario(
                inventario, tipo, cantidad, cantidadAnterior, nuevaCantidad, motivo.trim()));
        return aRespuesta(movimiento);
    }

    private Inventario bloquear(Long productoId) {
        return inventarioRepository.bloquearPorProducto(productoId)
                .orElseThrow(() -> new EntityNotFoundException(
                        "No hay inventario para el producto con ID " + productoId));
    }

    private Inventario obtener(Long productoId) {
        return inventarioRepository.findByProductoId(productoId)
                .orElseThrow(() -> new EntityNotFoundException(
                        "No hay inventario para el producto con ID " + productoId));
    }

    private MovimientoResponse aRespuesta(MovimientoInventario movimiento) {
        return new MovimientoResponse(
                movimiento.getId(),
                movimiento.getInventario().getProductoId(),
                movimiento.getTipo().name(),
                movimiento.getCantidad(),
                movimiento.getCantidadAnterior(),
                movimiento.getCantidadResultante(),
                movimiento.getMotivo(),
                movimiento.getFecha());
    }
}
