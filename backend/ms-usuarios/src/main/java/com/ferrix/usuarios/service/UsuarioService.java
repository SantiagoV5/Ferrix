package com.ferrix.usuarios.service;

import com.ferrix.usuarios.dto.UsuarioActualizarRequest;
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
import java.util.Locale;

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
        correo = normalizarCorreo(correo);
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

        protegerUltimoAdmin(usuario, usuario.getRol().getNombre(), false);
        usuario.setActivo(false);
        return UsuarioResponse.desde(usuarioRepository.save(usuario));
    }

    @Transactional
    public UsuarioResponse actualizarUsuario(Long id, @Valid UsuarioActualizarRequest request) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("No existe el usuario con id " + id));
        String correo = normalizarCorreo(request.correo());
        boolean cambiaCorreo = !correo.equalsIgnoreCase(usuario.getCorreo());
        if (cambiaCorreo && usuarioRepository.existsByCorreo(correo)) {
            throw new IllegalArgumentException("Ya existe un usuario con ese correo");
        }
        protegerUltimoAdmin(usuario, request.rol(), request.activo());

        usuario.setNombre(request.nombre());
        if (cambiaCorreo) {
            usuario.setCorreo(correo);
        }
        usuario.setActivo(request.activo());
        usuario.setRol(rolRepository.findByNombre(request.rol())
                .orElseThrow(() -> new EntityNotFoundException("No existe el rol solicitado")));
        if (request.contrasena() != null) {
            usuario.setContrasenaHash(passwordEncoder.encode(request.contrasena()));
        }
        return UsuarioResponse.desde(usuarioRepository.save(usuario));
    }

    private void protegerUltimoAdmin(Usuario usuario, NombreRol nuevoRol, boolean quedaActivo) {
        boolean esAdminActivo = usuario.isActivo() && usuario.getRol().getNombre() == NombreRol.ADMIN;
        boolean dejaDeSerlo = !quedaActivo || nuevoRol != NombreRol.ADMIN;
        if (esAdminActivo && dejaDeSerlo && usuarioRepository.contarActivosPorRol(NombreRol.ADMIN) <= 1) {
            throw new IllegalArgumentException("Debe quedar al menos un administrador activo");
        }
    }

    private static String normalizarCorreo(String correo) {
        return correo.trim().toLowerCase(Locale.ROOT);
    }
}
