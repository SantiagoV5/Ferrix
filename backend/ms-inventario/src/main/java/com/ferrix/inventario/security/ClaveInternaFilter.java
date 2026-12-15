package com.ferrix.inventario.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;

// Identifica a otro microservicio de Ferrix por la clave compartida
public class ClaveInternaFilter extends OncePerRequestFilter {

    private final byte[] clave;

    public ClaveInternaFilter(String clave) {
        if (clave.isBlank()) {
            throw new IllegalStateException("Falta configurar INTERNAL_API_KEY");
        }
        this.clave = clave.getBytes(StandardCharsets.UTF_8);
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        String recibida = request.getHeader("X-Clave-Interna");
        if (recibida != null && MessageDigest.isEqual(clave, recibida.getBytes(StandardCharsets.UTF_8))) {
            SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                    "servicio", null, List.of(new SimpleGrantedAuthority("ROLE_SERVICIO"))));
        }
        filterChain.doFilter(request, response);
    }
}
