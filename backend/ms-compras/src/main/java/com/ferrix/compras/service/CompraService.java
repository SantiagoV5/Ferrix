package com.ferrix.compras.service;

import com.ferrix.compras.client.InventarioClient;
import com.ferrix.compras.client.ProductoCatalogo;
import com.ferrix.compras.client.ProductoClient;
import com.ferrix.compras.dto.CompraRequest;
import com.ferrix.compras.dto.CompraResponse;
import com.ferrix.compras.dto.DetalleCompraResponse;
import com.ferrix.compras.entity.Compra;
import com.ferrix.compras.entity.EstadoCompra;
import com.ferrix.compras.exception.ConflictoException;
import com.ferrix.compras.exception.ServicioNoDisponibleException;
import com.ferrix.compras.repository.CompraRepository;
import com.ferrix.compras.security.Comprador;
import jakarta.persistence.EntityNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

// Sin @Transactional a proposito: no se mantiene abierta una transaccion mientras se llama a otros servicios
@Service
public class CompraService {

    private static final Logger log = LoggerFactory.getLogger(CompraService.class);

    // Mayor que los tiempos de espera HTTP: evita tocar una compra que todavia esta en curso
    private static final Duration ESPERA_REINTENTO = Duration.ofSeconds(30);

    private final CompraRepository compraRepository;
    private final ProductoClient productoClient;
    private final InventarioClient inventarioClient;

    public CompraService(
            CompraRepository compraRepository,
            ProductoClient productoClient,
            InventarioClient inventarioClient) {
        this.compraRepository = compraRepository;
        this.productoClient = productoClient;
        this.inventarioClient = inventarioClient;
    }

    public CompraResponse crear(CompraRequest request, Comprador comprador) {
        Compra compra = new Compra(comprador.id(), comprador.correo());
        cantidadesPorProducto(request).forEach((productoId, cantidad) -> {
            ProductoCatalogo producto = productoClient.obtener(productoId);
            if (!producto.activo()) {
                throw new ConflictoException("El producto " + producto.nombre() + " ya no esta a la venta");
            }
            compra.agregarDetalle(
                    producto.id(), producto.referencia(), producto.nombre(), producto.precio(), cantidad);
        });

        Compra procesada = descontarExistencias(compraRepository.save(compra));
        if (procesada.getEstado() == EstadoCompra.RECHAZADA) {
            throw new ConflictoException(procesada.getMotivoRechazo());
        }
        return aRespuesta(procesada);
    }

    public List<CompraResponse> listarTodas() {
        return compraRepository.findAllByOrderByIdDesc().stream().map(this::aRespuesta).toList();
    }

    public List<CompraResponse> listarDe(Comprador comprador) {
        return compraRepository.findByUsuarioIdOrderByIdDesc(comprador.id()).stream()
                .map(this::aRespuesta)
                .toList();
    }

    public CompraResponse buscarPorId(Long id, Comprador comprador) {
        return compraRepository.findConDetallesById(id)
                .filter(compra -> comprador.admin() || compra.getUsuarioId().equals(comprador.id()))
                .map(this::aRespuesta)
                .orElseThrow(() -> new EntityNotFoundException("No existe la compra con ID " + id));
    }

    @Scheduled(
            initialDelayString = "${compras.reintento-ms:30000}",
            fixedDelayString = "${compras.reintento-ms:30000}")
    public void reintentarPendientes() {
        reintentarPendientesAnterioresA(Instant.now().minus(ESPERA_REINTENTO));
    }

    void reintentarPendientesAnterioresA(Instant limite) {
        for (Compra compra : compraRepository.findByEstadoAndCreadaEnBeforeOrderByIdAsc(
                EstadoCompra.PENDIENTE, limite)) {
            Compra procesada = descontarExistencias(compra);
            log.info("Compra {} reintentada: {}", procesada.getId(), procesada.getEstado());
        }
    }

    // Si inventario no responde, la compra queda PENDIENTE y la retoma reintentarPendientes
    private Compra descontarExistencias(Compra compra) {
        try {
            inventarioClient.descontar(compra);
            compra.confirmar();
        } catch (ConflictoException exception) {
            compra.rechazar(exception.getMessage());
        } catch (ServicioNoDisponibleException exception) {
            log.warn("Compra {} pendiente: {}", compra.getId(), exception.getMessage());
            return compra;
        }
        return compraRepository.save(compra);
    }

    private Map<Long, Integer> cantidadesPorProducto(CompraRequest request) {
        Map<Long, Integer> cantidades = new TreeMap<>();
        request.items().forEach(item -> cantidades.merge(item.productoId(), item.cantidad(), Integer::sum));
        return cantidades;
    }

    private CompraResponse aRespuesta(Compra compra) {
        return new CompraResponse(
                compra.getId(),
                compra.getUsuarioId(),
                compra.getCorreoComprador(),
                compra.getEstado().name(),
                compra.getTotal(),
                compra.getMotivoRechazo(),
                compra.getCreadaEn(),
                compra.getDetalles().stream()
                        .map(detalle -> new DetalleCompraResponse(
                                detalle.getProductoId(),
                                detalle.getReferencia(),
                                detalle.getNombreProducto(),
                                detalle.getPrecioUnitario(),
                                detalle.getCantidad(),
                                detalle.getSubtotal()))
                        .toList());
    }
}
