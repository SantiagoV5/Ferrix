package com.ferrix.inventario.service;

import com.ferrix.inventario.dto.DescuentoCompraRequest;
import com.ferrix.inventario.entity.DescuentoCompra;
import com.ferrix.inventario.entity.Inventario;
import com.ferrix.inventario.entity.MovimientoInventario;
import com.ferrix.inventario.entity.TipoMovimiento;
import com.ferrix.inventario.exception.DescuentoRechazadoException;
import com.ferrix.inventario.repository.DescuentoCompraRepository;
import com.ferrix.inventario.repository.InventarioRepository;
import com.ferrix.inventario.repository.MovimientoInventarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.TreeMap;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class DescuentoCompraService {

    private final InventarioRepository inventarioRepository;
    private final MovimientoInventarioRepository movimientoRepository;
    private final DescuentoCompraRepository descuentoRepository;

    public DescuentoCompraService(
            InventarioRepository inventarioRepository,
            MovimientoInventarioRepository movimientoRepository,
            DescuentoCompraRepository descuentoRepository) {
        this.inventarioRepository = inventarioRepository;
        this.movimientoRepository = movimientoRepository;
        this.descuentoRepository = descuentoRepository;
    }

    // Una sola transaccion: se descuentan todos los productos o ninguno
    @Transactional
    public void descontar(DescuentoCompraRequest request) {
        Map<Long, Integer> cantidades = new TreeMap<>();
        request.items().forEach(item -> cantidades.merge(item.productoId(), item.cantidad(), Integer::sum));

        // Bloquea las filas antes de revisar si la compra ya se desconto: dos envios iguales pasan de a uno
        Map<Long, Inventario> inventarios = inventarioRepository.bloquearPorProductos(cantidades.keySet()).stream()
                .collect(Collectors.toMap(Inventario::getProductoId, Function.identity()));
        if (descuentoRepository.existsById(request.compraId())) {
            return;
        }

        cantidades.forEach((productoId, cantidad) -> {
            Inventario inventario = inventarios.get(productoId);
            int disponible = inventario == null ? 0 : inventario.getCantidad();
            if (cantidad > disponible) {
                throw new DescuentoRechazadoException(productoId, disponible);
            }
            inventario.setCantidad(disponible - cantidad);
            movimientoRepository.save(new MovimientoInventario(
                    inventario, TipoMovimiento.SALIDA, cantidad, disponible, disponible - cantidad,
                    "Compra " + request.compraId()));
        });
        descuentoRepository.save(new DescuentoCompra(request.compraId()));
    }
}
