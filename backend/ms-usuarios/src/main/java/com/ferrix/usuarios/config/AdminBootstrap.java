package com.ferrix.usuarios.config;

import com.ferrix.usuarios.entity.NombreRol;
import com.ferrix.usuarios.entity.Rol;
import com.ferrix.usuarios.entity.Usuario;
import com.ferrix.usuarios.repository.RolRepository;
import com.ferrix.usuarios.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Component
@Order(2)
public class AdminBootstrap implements ApplicationRunner {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean enabled;
    private final String nombre;
    private final String correo;
    private final String contrasena;

    public AdminBootstrap(
            UsuarioRepository usuarioRepository,
            RolRepository rolRepository,
            PasswordEncoder passwordEncoder,
            @Value("${ferrix.admin.bootstrap.enabled:false}") boolean enabled,
            @Value("${ferrix.admin.bootstrap.nombre:}") String nombre,
            @Value("${ferrix.admin.bootstrap.correo:}") String correo,
            @Value("${ferrix.admin.bootstrap.contrasena:}") String contrasena) {
        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
        this.enabled = enabled;
        this.nombre = nombre;
        this.correo = correo.trim().toLowerCase(Locale.ROOT);
        this.contrasena = contrasena;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!enabled) {
            return;
        }

        validarConfiguracion();

        if (usuarioRepository.existsByRolNombre(NombreRol.ADMIN)) {
            return;
        }

        if (usuarioRepository.existsByCorreo(correo)) {
            throw new IllegalStateException(
                    "No se puede crear el administrador inicial: el correo configurado ya pertenece a un usuario");
        }

        Rol rolAdmin = rolRepository.findByNombre(NombreRol.ADMIN)
                .orElseThrow(() -> new IllegalStateException("No se encontró el rol ADMIN durante el arranque"));

        usuarioRepository.save(new Usuario(
                nombre,
                correo,
                passwordEncoder.encode(contrasena),
                true,
                rolAdmin));
    }

    private void validarConfiguracion() {
        if (nombre.isBlank() || correo.isBlank() || contrasena.isBlank()) {
            throw new IllegalStateException(
                    "El bootstrap ADMIN está habilitado, pero falta configurar nombre, correo o contraseña");
        }
        if (contrasena.length() < 12 || contrasena.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
            throw new IllegalStateException(
                    "La contraseña del ADMIN inicial debe tener al menos 12 caracteres y máximo 72 bytes UTF-8");
        }
    }
}
