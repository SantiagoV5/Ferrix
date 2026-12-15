package com.ferrix.usuarios.controller;

import com.ferrix.usuarios.entity.NombreRol;
import com.ferrix.usuarios.repository.UsuarioRepository;
import com.ferrix.usuarios.service.UsuarioService;
import com.ferrix.usuarios.dto.UsuarioCrearRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@WithMockUser(roles = "ADMIN")
class UsuarioControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private UsuarioService usuarioService;

    @Test
    void createsUserAndDoesNotReturnPasswordHash() throws Exception {
        mockMvc.perform(post("/api/usuarios")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nombre": "Ana",
                                  "correo": "ana.controller@ferrix.test",
                                  "contrasena": "clave-segura-123",
                                  "rol": "CLIENTE"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.nombre").value("Ana"))
                .andExpect(jsonPath("$.rol").value(NombreRol.CLIENTE.name()))
                .andExpect(jsonPath("$.contrasenaHash").doesNotExist());
    }

    @Test
    void rejectsInvalidRequest() throws Exception {
        mockMvc.perform(post("/api/usuarios")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nombre": "",
                                  "correo": "correo-invalido",
                                  "contrasena": "corta",
                                  "rol": "CLIENTE"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores.nombre").exists())
                .andExpect(jsonPath("$.errores.correo").exists())
                .andExpect(jsonPath("$.errores.contrasena").exists());
    }

    @Test
    void getsExistingUserWithoutReturningPasswordHash() throws Exception {
        Long id = usuarioService.crearUsuario(
                new UsuarioCrearRequest(
                        "Marta", "marta.controller@ferrix.test", "clave-segura-123", NombreRol.CLIENTE))
                .getId();

        mockMvc.perform(get("/api/usuarios/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.correo").value("marta.controller@ferrix.test"))
                .andExpect(jsonPath("$.contrasenaHash").doesNotExist());
    }

    @Test
    void reportsMissingUserAndDeactivatesExistingUser() throws Exception {
        mockMvc.perform(get("/api/usuarios/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.mensaje").value("No existe el usuario con id 999999"));

        mockMvc.perform(post("/api/usuarios")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nombre": "Luis",
                                  "correo": "luis.controller@ferrix.test",
                                  "contrasena": "clave-segura-123",
                                  "rol": "CLIENTE"
                                }
                                """))
                .andExpect(status().isCreated());

        Long id = usuarioRepository.findByCorreo("luis.controller@ferrix.test")
                .orElseThrow()
                .getId();

        mockMvc.perform(patch("/api/usuarios/{id}/desactivar", id).with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activo").value(false));
    }

    @Test
    void duplicateEmailReturnsConflict() throws Exception {
        String request = """
                {
                  "nombre": "Eva",
                  "correo": "eva.controller@ferrix.test",
                  "contrasena": "clave-segura-123",
                  "rol": "ADMIN"
                }
                """;

        mockMvc.perform(post("/api/usuarios")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/usuarios")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.mensaje").value("Ya existe un usuario con ese correo"));
    }

    @Test
    void listEndpointReturnsUserCollection() throws Exception {
        mockMvc.perform(get("/api/usuarios"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }
}
