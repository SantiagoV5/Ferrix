package com.ferrix.compras.client;

import com.ferrix.compras.exception.ServicioNoDisponibleException;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
public class ProductoClient {

    private final RestClient restClient;

    public ProductoClient(@Value("${services.productos.url}") String productosUrl) {
        this.restClient = ClienteHttp.para(productosUrl).build();
    }

    public ProductoCatalogo obtener(Long productoId) {
        try {
            return restClient.get()
                    .uri("/api/productos/{id}", productoId)
                    .retrieve()
                    .body(ProductoCatalogo.class);
        } catch (HttpClientErrorException.NotFound exception) {
            throw new EntityNotFoundException("No existe el producto con ID " + productoId);
        } catch (RestClientException exception) {
            throw new ServicioNoDisponibleException("No fue posible consultar el servicio de productos");
        }
    }
}
