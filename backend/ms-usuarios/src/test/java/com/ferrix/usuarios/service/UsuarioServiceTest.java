package com.ferrix.usuarios.service;

import com.ferrix.usuarios.dto.UsuarioActualizarRequest;
import com.ferrix.usuarios.dto.UsuarioCrearRequest;
import com.ferrix.usuarios.dto.UsuarioResponse;
import com.ferrix.usuarios.entity.NombreRol;
import com.ferrix.usuarios.entity.Usuario;
import com.ferrix.usuarios.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@Transactional
class UsuarioServiceTest {

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void createsFindsListsAndDeactivatesUserWithoutExposingPassword() {
        UsuarioResponse creado = usuarioService.crearUsuario(
                new UsuarioCrearRequest("Ana", "ana.service@ferrix.test", "clave-segura-123", NombreRol.CLIENTE));

        assertThat(creado.getId()).isNotNull();
        assertThat(creado.getRol()).isEqualTo(NombreRol.CLIENTE);
        assertThat(creado.isActivo()).isTrue();
        assertThat(UsuarioResponse.class.getDeclaredFields())
                .extracting(java.lang.reflect.Field::getName)
                .doesNotContain("contrasenaHash");

        Usuario usuarioGuardado = usuarioRepository.findById(creado.getId()).orElseThrow();
        assertThat(passwordEncoder.matches("clave-segura-123", usuarioGuardado.getContrasenaHash())).isTrue();
        assertThat(usuarioService.buscarPorId(creado.getId()).getCorreo()).isEqualTo("ana.service@ferrix.test");
        assertThat(usuarioService.listarUsuarios())
                .extracting(UsuarioResponse::getId)
                .contains(creado.getId());

        assertThat(usuarioService.desactivarUsuario(creado.getId()).isActivo()).isFalse();
    }

    @Test
    void rejectsDuplicateEmail() {
        usuarioService.crearUsuario(
                new UsuarioCrearRequest("Ana", "ana.duplicada@ferrix.test", "clave-segura-123", NombreRol.ADMIN));

        assertThatThrownBy(() -> usuarioService.crearUsuario(
                new UsuarioCrearRequest("Otra Ana", "ana.duplicada@ferrix.test", "otra-clave-123", NombreRol.ADMIN)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("Ya existe un usuario con ese correo");
    }

    @Test
    void updatesUserAndKeepsPasswordWhenItIsNotSent() {
        Long id = usuarioService.crearUsuario(
                new UsuarioCrearRequest("Ana", "ana.editar@ferrix.test", "clave-segura-123", NombreRol.CLIENTE)).getId();

        UsuarioResponse editado = usuarioService.actualizarUsuario(id, new UsuarioActualizarRequest(
                "Ana Maria", "Ana.Nueva@ferrix.test", null, NombreRol.ADMIN, true));

        assertThat(editado.getNombre()).isEqualTo("Ana Maria");
        assertThat(editado.getCorreo()).isEqualTo("ana.nueva@ferrix.test");
        assertThat(editado.getRol()).isEqualTo(NombreRol.ADMIN);
        assertThat(passwordEncoder.matches("clave-segura-123",
                usuarioRepository.findById(id).orElseThrow().getContrasenaHash())).isTrue();
    }

    @Test
    void keepsAtLeastOneActiveAdmin() {
        Long id = usuarioService.crearUsuario(
                new UsuarioCrearRequest("Unica", "unica@ferrix.test", "clave-segura-123", NombreRol.ADMIN)).getId();

        assertThatThrownBy(() -> usuarioService.desactivarUsuario(id))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> usuarioService.actualizarUsuario(id, new UsuarioActualizarRequest(
                "Unica", "unica@ferrix.test", null, NombreRol.CLIENTE, true)))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
