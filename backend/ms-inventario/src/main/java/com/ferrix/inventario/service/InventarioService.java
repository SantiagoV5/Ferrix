package com.ferrix.inventario.service;

import com.ferrix.inventario.client.ProductoClient;
import com.ferrix.inventario.dto.DisponibilidadResponse;
import com.ferrix.inventario.dto.InventarioRequest;
import com.ferrix.inventario.dto.InventarioResponse;
import com.ferrix.inventario.dto.StockMinimoRequest;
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
public class InventarioService {

    private final InventarioRepository inventarioRepository;
    private final MovimientoInventarioRepository movimientoRepository;
    private final ProductoClient productoClient;

    public InventarioService(
            InventarioRepository inventarioRepository,
            MovimientoInventarioRepository movimientoRepository,
            ProductoClient productoClient) {
        this.inventarioRepository = inventarioRepository;
        this.movimientoRepository = movimientoRepository;
        this.productoClient = productoClient;
    }

    @Transactional(readOnly = true)
    public List<InventarioResponse> listar() {
        return aRespuestas(inventarioRepository.findAllByOrderByIdAsc());
    }

    @Transactional(readOnly = true)
    public List<InventarioResponse> listarStockBajo() {
        return aRespuestas(inventarioRepository.buscarStockBajo());
    }

    @Transactional(readOnly = true)
    public List<InventarioResponse> listarAgotados() {
        return aRespuestas(inventarioRepository.findByCantidadOrderByIdAsc(0));
    }

    @Transactional(readOnly = true)
    public InventarioResponse buscarPorId(Long id) {
        return aRespuesta(obtener(id));
    }

    @Transactional(readOnly = true)
    public InventarioResponse buscarPorProducto(Long productoId) {
        return aRespuesta(inventarioRepository.findByProductoId(productoId)
                .orElseThrow(() -> new EntityNotFoundException(
                        "No hay inventario para el producto con ID " + productoId)));
    }

    @Transactional(readOnly = true)
    public List<DisponibilidadResponse> consultarDisponibilidad(List<Long> productoIds) {
        return inventarioRepository.findByProductoIdIn(productoIds).stream()
                .map(inventario -> new DisponibilidadResponse(
                        inventario.getProductoId(), inventario.getCantidad(), estadoDe(inventario)))
                .toList();
    }

    public InventarioResponse crear(InventarioRequest request) {
        productoClient.verificarQueExiste(request.productoId());
        if (inventarioRepository.existsByProductoId(request.productoId())) {
            throw new ConflictoException("El producto ya tiene un inventario registrado");
        }
        Inventario inventario = inventarioRepository.saveAndFlush(new Inventario(
                request.productoId(),
                request.cantidadInicial(),
                request.stockMinimo()));
        if (request.cantidadInicial() > 0) {
            movimientoRepository.save(new MovimientoInventario(
                    inventario,
                    TipoMovimiento.ENTRADA,
                    request.cantidadInicial(),
                    0,
                    request.cantidadInicial(),
                    "Inventario inicial"));
        }
        return aRespuesta(inventario);
    }

    public InventarioResponse actualizarStockMinimo(Long id, StockMinimoRequest request) {
        Inventario inventario = obtener(id);
        inventario.setStockMinimo(request.stockMinimo());
        return aRespuesta(inventarioRepository.saveAndFlush(inventario));
    }

    public void eliminar(Long id) {
        Inventario inventario = obtener(id);
        if (inventario.getCantidad() > 0) {
            throw new ConflictoException("No se puede eliminar un inventario con existencias");
        }
        inventarioRepository.delete(inventario);
    }

    private Inventario obtener(Long id) {
        return inventarioRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("No existe el inventario con ID " + id));
    }

    private List<InventarioResponse> aRespuestas(List<Inventario> inventarios) {
        return inventarios.stream().map(this::aRespuesta).toList();
    }

    private InventarioResponse aRespuesta(Inventario inventario) {
        return new InventarioResponse(
                inventario.getId(),
                inventario.getProductoId(),
                inventario.getCantidad(),
                inventario.getStockMinimo(),
                estadoDe(inventario),
                inventario.getActualizadoEn());
    }

    private String estadoDe(Inventario inventario) {
        if (inventario.getCantidad() == 0) {
            return "AGOTADO";
        }
        return inventario.getCantidad() <= inventario.getStockMinimo() ? "STOCK_BAJO" : "DISPONIBLE";
    }
}
