package com.ferrix.gateway.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.server.mvc.handler.GatewayRouterFunctions;
import org.springframework.cloud.gateway.server.mvc.handler.HandlerFunctions;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.function.RouterFunction;
import org.springframework.web.servlet.function.ServerResponse;

import java.net.URI;

import static org.springframework.cloud.gateway.server.mvc.filter.BeforeFilterFunctions.uri;
import static org.springframework.web.servlet.function.RequestPredicates.path;

@Configuration
public class ProductosRoutes {

    @Bean
    public RouterFunction<ServerResponse> rutasProductos(
            @Value("${services.productos.url}") URI productosUrl) {
        return GatewayRouterFunctions.route("ms-productos")
                .route(path("/api/productos/**"), HandlerFunctions.http())
                .before(uri(productosUrl))
                .build();
    }

    @Bean
    public RouterFunction<ServerResponse> rutasCategorias(
            @Value("${services.productos.url}") URI productosUrl) {
        return GatewayRouterFunctions.route("ms-categorias")
                .route(path("/api/categorias/**"), HandlerFunctions.http())
                .before(uri(productosUrl))
                .build();
    }
}
