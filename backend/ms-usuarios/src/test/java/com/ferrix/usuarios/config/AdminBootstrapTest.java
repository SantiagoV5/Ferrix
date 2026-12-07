package com.ferrix.usuarios.config;

import com.ferrix.usuarios.entity.NombreRol;
import com.ferrix.usuarios.entity.Rol;
import com.ferrix.usuarios.entity.Usuario;
import com.ferrix.usuarios.repository.RolRepository;
import com.ferrix.usuarios.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminBootstrapTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private RolRepository rolRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Test
    void doesNothingWhenBootstrapIsDisabled() throws Exception {
        AdminBootstrap bootstrap = new AdminBootstrap(
                usuarioRepository, rolRepository, passwordEncoder, false, "", "", "");

        bootstrap.run(new DefaultApplicationArguments());

        verify(usuarioRepository, never()).save(org.mockito.ArgumentMatchers.any(Usuario.class));
        verify(usuarioRepository, never()).existsByRolNombre(NombreRol.ADMIN);
    }

    @Test
    void createsHashedAdminOnlyWhenNoAdminExists() throws Exception {
        Rol rolAdmin = new Rol(NombreRol.ADMIN);
        when(usuarioRepository.existsByRolNombre(NombreRol.ADMIN)).thenReturn(false);
        when(usuarioRepository.existsByCorreo("admin@ferrix.test")).thenReturn(false);
        when(rolRepository.findByNombre(NombreRol.ADMIN)).thenReturn(Optional.of(rolAdmin));
        when(passwordEncoder.encode("una-clave-admin-segura"))
                .thenReturn("bcrypt-hash");

        AdminBootstrap bootstrap = new AdminBootstrap(
                usuarioRepository,
                rolRepository,
                passwordEncoder,
                true,
                "Administradora",
                "admin@ferrix.test",
                "una-clave-admin-segura");

        bootstrap.run(new DefaultApplicationArguments());

        ArgumentCaptor<Usuario> usuarioCaptor = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(usuarioCaptor.capture());
        Usuario guardado = usuarioCaptor.getValue();
        assertThat(guardado.getNombre()).isEqualTo("Administradora");
        assertThat(guardado.getCorreo()).isEqualTo("admin@ferrix.test");
        assertThat(guardado.getContrasenaHash()).isEqualTo("bcrypt-hash");
        assertThat(guardado.getRol()).isSameAs(rolAdmin);
        assertThat(guardado.isActivo()).isTrue();
    }

    @Test
    void refusesToPromoteAnExistingCustomerToAdmin() {
        when(usuarioRepository.existsByRolNombre(NombreRol.ADMIN)).thenReturn(false);
        when(usuarioRepository.existsByCorreo("cliente@ferrix.test")).thenReturn(true);

        AdminBootstrap bootstrap = new AdminBootstrap(
                usuarioRepository,
                rolRepository,
                passwordEncoder,
                true,
                "Administradora",
                "cliente@ferrix.test",
                "una-clave-admin-segura");

        assertThatThrownBy(() -> bootstrap.run(new DefaultApplicationArguments()))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("ya pertenece a un usuario");
        verify(usuarioRepository, never()).save(org.mockito.ArgumentMatchers.any(Usuario.class));
    }
}
