package com.ferrix.usuarios.repository;

import com.ferrix.usuarios.entity.NombreRol;
import com.ferrix.usuarios.entity.Rol;
import com.ferrix.usuarios.entity.Usuario;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Transactional
class UsuarioRepositoryTest {

    @Autowired
    private RolRepository rolRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Test
    void findByNombreReturnsRole() {
        assertThat(rolRepository.findByNombre(NombreRol.ADMIN))
                .isPresent()
                .get()
                .extracting(Rol::getNombre)
                .isEqualTo(NombreRol.ADMIN);
    }

    @Test
    void findByCorreoAndExistsByCorreoUseUniqueEmail() {
        Rol rol = rolRepository.findByNombre(NombreRol.CLIENTE).orElseThrow();
        Usuario usuario = usuarioRepository.save(
                new Usuario("Ana", "ana@ferrix.test", "hashed-password", true, rol));

        assertThat(usuarioRepository.findByCorreo("ana@ferrix.test"))
                .isPresent()
                .get()
                .extracting(Usuario::getId)
                .isEqualTo(usuario.getId());
        assertThat(usuarioRepository.existsByCorreo("ana@ferrix.test")).isTrue();
        assertThat(usuarioRepository.existsByCorreo("ausente@ferrix.test")).isFalse();
    }
}
