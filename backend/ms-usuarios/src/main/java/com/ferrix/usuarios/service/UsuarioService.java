package com.ferrix.usuarios.service;

import com.ferrix.usuarios.dto.UsuarioCrearRequest;
import com.ferrix.usuarios.dto.UsuarioResponse;
import com.ferrix.usuarios.dto.RegistroRequest;
import com.ferrix.usuarios.entity.NombreRol;
import com.ferrix.usuarios.entity.Rol;
import com.ferrix.usuarios.entity.Usuario;
import com.ferrix.usuarios.repository.RolRepository;
import com.ferrix.usuarios.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

import java.util.List;

@Service
@Validated
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            RolRepository rolRepository,
            PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UsuarioResponse crearUsuario(@Valid UsuarioCrearRequest request) {
        return crearUsuario(request.getNombre(), request.getCorreo(), request.getContrasena(), request.getRol());
    }

    @Transactional
    public UsuarioResponse registrarCliente(@Valid RegistroRequest request) {
        return crearUsuario(
                request.getNombre(),
                request.getCorreo(),
                request.getContrasena(),
                NombreRol.CLIENTE);
    }

    private UsuarioResponse crearUsuario(
            String nombre,
            String correo,
            String contrasena,
            NombreRol nombreRol) {
        if (usuarioRepository.existsByCorreo(correo)) {
            throw new IllegalArgumentException("Ya existe un usuario con ese correo");
        }

        Rol rol = rolRepository.findByNombre(nombreRol)
                .orElseThrow(() -> new EntityNotFoundException("No existe el rol solicitado"));

        Usuario usuario = new Usuario(
                nombre,
                correo,
                passwordEncoder.encode(contrasena),
                true,
                rol);

        return UsuarioResponse.desde(usuarioRepository.save(usuario));
    }

    @Transactional(readOnly = true)
    public UsuarioResponse buscarPorId(Long id) {
        return usuarioRepository.findById(id)
                .map(UsuarioResponse::desde)
                .orElseThrow(() -> new EntityNotFoundException("No existe el usuario con id " + id));
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listarUsuarios() {
        return usuarioRepository.findAll().stream()
                .map(UsuarioResponse::desde)
                .toList();
    }

    @Transactional
    public UsuarioResponse desactivarUsuario(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("No existe el usuario con id " + id));

        usuario.setActivo(false);
        return UsuarioResponse.desde(usuarioRepository.save(usuario));
    }
}
