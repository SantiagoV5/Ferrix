package com.ferrix.usuarios.service;

import com.ferrix.usuarios.dto.LoginRequest;
import com.ferrix.usuarios.dto.RegistroRequest;
import com.ferrix.usuarios.dto.TokenResponse;
import com.ferrix.usuarios.dto.UsuarioResponse;
import com.ferrix.usuarios.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;
import jakarta.validation.Valid;

@Service
@Validated
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UsuarioService usuarioService;

    public AuthService(
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            UsuarioService usuarioService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.usuarioService = usuarioService;
    }

    public TokenResponse iniciarSesion(@Valid LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getCorreo(), request.getContrasena()));
        return new TokenResponse(jwtService.crearToken((UserDetails) authentication.getPrincipal()));
    }

    public UsuarioResponse registrar(@Valid RegistroRequest request) {
        return usuarioService.registrarCliente(request);
    }
}
