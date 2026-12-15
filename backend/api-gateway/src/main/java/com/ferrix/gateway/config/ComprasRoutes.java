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
public class ComprasRoutes {

    @Bean
    public RouterFunction<ServerResponse> rutasCompras(
            @Value("${services.compras.url}") URI comprasUrl) {
        return GatewayRouterFunctions.route("ms-compras")
                .route(path("/api/compras/**"), HandlerFunctions.http())
                .before(uri(comprasUrl))
                .build();
    }
}
