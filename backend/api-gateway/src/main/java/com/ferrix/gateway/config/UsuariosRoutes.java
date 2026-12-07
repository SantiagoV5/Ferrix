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
public class UsuariosRoutes {

    @Bean
    public RouterFunction<ServerResponse> rutasAutenticacionUsuarios(
            @Value("${services.usuarios.url}") URI usuariosUrl) {
        return GatewayRouterFunctions.route("ms-usuarios-auth")
                .route(path("/api/auth/**"), HandlerFunctions.http())
                .before(uri(usuariosUrl))
                .build();
    }

    @Bean
    public RouterFunction<ServerResponse> rutasGestionUsuarios(
            @Value("${services.usuarios.url}") URI usuariosUrl) {
        return GatewayRouterFunctions.route("ms-usuarios")
                .route(path("/api/usuarios/**"), HandlerFunctions.http())
                .before(uri(usuariosUrl))
                .build();
    }
}
