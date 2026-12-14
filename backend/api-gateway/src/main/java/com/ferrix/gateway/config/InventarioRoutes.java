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
public class InventarioRoutes {

    @Bean
    public RouterFunction<ServerResponse> rutasInventario(
            @Value("${services.inventario.url}") URI inventarioUrl) {
        return GatewayRouterFunctions.route("ms-inventario")
                .route(path("/api/inventario/**"), HandlerFunctions.http())
                .before(uri(inventarioUrl))
                .build();
    }
}
