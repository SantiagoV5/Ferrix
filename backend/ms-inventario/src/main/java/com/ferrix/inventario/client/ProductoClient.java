package com.ferrix.inventario.client;

import com.ferrix.inventario.exception.ServicioNoDisponibleException;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.time.Duration;

@Component
public class ProductoClient {

    private final RestClient restClient;

    public ProductoClient(@Value("${services.productos.url:http://localhost:8082}") String productosUrl) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(3));
        factory.setReadTimeout(Duration.ofSeconds(5));
        this.restClient = RestClient.builder()
                .baseUrl(productosUrl)
                .requestFactory(factory)
                .build();
    }

    public void verificarQueExiste(Long productoId) {
        try {
            restClient.get()
                    .uri("/api/productos/{id}", productoId)
                    .retrieve()
                    .toBodilessEntity();
        } catch (HttpClientErrorException.NotFound exception) {
            throw new EntityNotFoundException("No existe el producto con ID " + productoId);
        } catch (RestClientException exception) {
            throw new ServicioNoDisponibleException("No fue posible consultar el servicio de productos");
        }
    }
}
