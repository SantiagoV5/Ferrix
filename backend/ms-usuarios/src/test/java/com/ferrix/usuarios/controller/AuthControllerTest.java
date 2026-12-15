package com.ferrix.usuarios.controller;

import com.ferrix.usuarios.entity.NombreRol;
import com.ferrix.usuarios.entity.Usuario;
import com.ferrix.usuarios.repository.UsuarioRepository;
import com.ferrix.usuarios.security.JwtService;
import com.ferrix.usuarios.security.UsuarioAutenticado;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private JwtService jwtService;

    @Test
    void publicRegistrationAlwaysCreatesCustomerAndCannotAdministerUsers() throws Exception {
        mockMvc.perform(post("/api/auth/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nombre": "Sofia",
                                  "correo": "sofia.auth@ferrix.test",
                                  "contrasena": "clave-segura-123",
                                  "rol": "ADMIN"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.rol").value(NombreRol.CLIENTE.name()))
                .andExpect(jsonPath("$.contrasenaHash").doesNotExist());

        assertThat(usuarioRepository.findByCorreo("sofia.auth@ferrix.test"))
                .get()
                .extracting(usuario -> usuario.getRol().getNombre())
                .isEqualTo(NombreRol.CLIENTE);

        String token = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "correo": "sofia.auth@ferrix.test",
                                  "contrasena": "clave-segura-123"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tipo").value("Bearer"))
                .andReturn()
                .getResponse()
                .getContentAsString()
                .replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");

        mockMvc.perform(get("/api/usuarios")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void invalidCredentialsAreUnauthorized() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "correo": "nadie@ferrix.test",
                                  "contrasena": "clave-incorrecta"
                                }
                                """))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void emailIsCaseInsensitive() throws Exception {
        registrar("Mayus.Auth@ferrix.test").andExpect(status().isCreated())
                .andExpect(jsonPath("$.correo").value("mayus.auth@ferrix.test"));
        registrar("mayus.auth@FERRIX.test").andExpect(status().isConflict());
    }

    @Test
    void deactivatedUserLosesAccessImmediately() throws Exception {
        registrar("baja.auth@ferrix.test").andExpect(status().isCreated());
        Usuario usuario = usuarioRepository.findByCorreo("baja.auth@ferrix.test").orElseThrow();
        String token = jwtService.crearToken(new UsuarioAutenticado(usuario));
        mockMvc.perform(get("/api/usuarios").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        usuario.setActivo(false);
        usuarioRepository.save(usuario);

        mockMvc.perform(get("/api/usuarios").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tokenIdentifiesTheUser() throws Exception {
        registrar("claims.auth@ferrix.test").andExpect(status().isCreated());
        Usuario usuario = usuarioRepository.findByCorreo("claims.auth@ferrix.test").orElseThrow();

        Claims claims = jwtService.validarYObtenerClaims(
                jwtService.crearToken(new UsuarioAutenticado(usuario)));

        assertThat(claims.get("id", Long.class)).isEqualTo(usuario.getId());
        assertThat(claims.get("nombre", String.class)).isEqualTo("Prueba");
    }

    private ResultActions registrar(String correo) throws Exception {
        return mockMvc.perform(post("/api/auth/registro")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        { "nombre": "Prueba", "correo": "%s", "contrasena": "clave-segura-123" }
                        """.formatted(correo)));
    }

    @Test
    void userAdministrationRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/usuarios"))
                .andExpect(status().isUnauthorized());
    }
}
