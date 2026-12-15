package com.ferrix.inventario.security;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            @Value("${jwt.secret}") String secret,
            @Value("${interno.clave}") String claveInterna) throws Exception {
        return http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(authorize -> authorize
                        .requestMatchers("/error").permitAll()
                        .requestMatchers("/interno/**").hasRole("SERVICIO")
                        .requestMatchers(HttpMethod.GET, "/api/inventario/disponibilidad").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/inventario/producto/*").authenticated()
                        .anyRequest().hasRole("ADMIN"))
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint((request, response, exception) -> escribirError(
                                response, HttpServletResponse.SC_UNAUTHORIZED, "Autenticacion requerida"))
                        .accessDeniedHandler((request, response, exception) -> escribirError(
                                response, HttpServletResponse.SC_FORBIDDEN,
                                "No tienes permisos para esta operacion")))
                .addFilterBefore(new JwtAuthenticationFilter(secret), UsernamePasswordAuthenticationFilter.class)
                .addFilterBefore(new ClaveInternaFilter(claveInterna), UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    // Este servicio no administra usuarios: evita que Spring genere uno por defecto
    @Bean
    public UserDetailsService userDetailsService() {
        return nombre -> {
            throw new UsernameNotFoundException("Este servicio no gestiona usuarios");
        };
    }

    private void escribirError(HttpServletResponse response, int estado, String mensaje) throws IOException {
        response.setStatus(estado);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write("{\"mensaje\":\"" + mensaje + "\"}");
    }
}
