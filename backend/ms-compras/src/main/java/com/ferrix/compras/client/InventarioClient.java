package com.ferrix.compras.client;

import com.ferrix.compras.entity.Compra;
import com.ferrix.compras.entity.DetalleCompra;
import com.ferrix.compras.exception.ConflictoException;
import com.ferrix.compras.exception.ServicioNoDisponibleException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.List;

@Component
public class InventarioClient {

    private final RestClient restClient;

    public InventarioClient(
            @Value("${services.inventario.url}") String inventarioUrl,
            @Value("${interno.clave}") String claveInterna) {
        this.restClient = ClienteHttp.para(inventarioUrl)
                .defaultHeader("X-Clave-Interna", claveInterna)
                .build();
    }

    /**
     * Descuenta todos los productos de la compra o ninguno. Es seguro repetirlo: inventario
     * reconoce el ID de la compra y no descuenta dos veces.
     *
     * @throws ConflictoException            inventario rechazo la compra; no se desconto nada
     * @throws ServicioNoDisponibleException no se sabe si se desconto; hay que reintentar
     */
    public void descontar(Compra compra) {
        List<Item> items = compra.getDetalles().stream()
                .map(detalle -> new Item(detalle.getProductoId(), detalle.getCantidad()))
                .toList();
        try {
            restClient.post()
                    .uri("/interno/inventario/descuentos")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(new Descuento(compra.getId(), items))
                    .retrieve()
                    .toBodilessEntity();
        } catch (HttpClientErrorException.UnprocessableContent exception) {
            throw new ConflictoException(explicar(exception.getResponseBodyAs(Rechazo.class), compra));
        } catch (RestClientException exception) {
            throw new ServicioNoDisponibleException("No fue posible confirmar las existencias");
        }
    }

    private static String explicar(Rechazo rechazo, Compra compra) {
        if (rechazo == null) {
            return "No hay existencias suficientes";
        }
        String producto = compra.getDetalles().stream()
                .filter(detalle -> detalle.getProductoId().equals(rechazo.productoId()))
                .map(DetalleCompra::getNombreProducto)
                .findFirst()
                .orElse("un producto");
        return switch (rechazo.disponibles()) {
            case 0 -> "No quedan existencias de " + producto;
            case 1 -> "Solo queda 1 unidad de " + producto;
            default -> "Solo quedan " + rechazo.disponibles() + " unidades de " + producto;
        };
    }

    private record Item(Long productoId, int cantidad) {
    }

    private record Descuento(Long compraId, List<Item> items) {
    }

    private record Rechazo(Long productoId, int disponibles) {
    }
}
