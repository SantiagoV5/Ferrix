package com.ferrix.productos.controller;

import com.ferrix.productos.repository.CategoriaRepository;
import com.ferrix.productos.repository.ProductoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@WithMockUser(roles = "ADMIN")
class ProductoApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private CategoriaRepository categoriaRepository;

    @BeforeEach
    void limpiarDatos() {
        productoRepository.deleteAll();
        categoriaRepository.deleteAll();
    }

    @Test
    void administraProductosYCategoriasYPermiteConsultasDelCatalogo() throws Exception {
        long categoriaId = crearCategoria("Herramientas");
        String producto = """
                {
                  "referencia":"FER-001",
                  "nombre":"Taladro",
                  "descripcion":"Taladro percutor",
                  "precio":129900.00,
                  "activo":true,
                  "imagenUrl":"https://ferrix.test/taladro.jpg",
                  "categoriaId":%d
                }
                """.formatted(categoriaId);

        MvcResult productoCreado = mockMvc.perform(post("/api/productos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(producto))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", containsString("/api/productos/")))
                .andExpect(jsonPath("$.referencia").value("FER-001"))
                .andExpect(jsonPath("$.categoriaNombre").value("Herramientas"))
                .andReturn();
        long productoId = idDeLocation(productoCreado);

        mockMvc.perform(get("/api/categorias/{id}", categoriaId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Herramientas"));
        mockMvc.perform(put("/api/categorias/{id}", categoriaId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nombre":"Herramientas y taller",
                                  "descripcion":"Herramientas para el taller",
                                  "activa":true
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Herramientas y taller"));

        mockMvc.perform(get("/api/productos").param("categoriaId", String.valueOf(categoriaId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nombre").value("Taladro"));
        mockMvc.perform(get("/api/productos").param("termino", "fer-001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].referencia").value("FER-001"));
        mockMvc.perform(get("/api/productos")
                        .param("categoriaId", String.valueOf(categoriaId))
                        .param("termino", "fer-001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].referencia").value("FER-001"));
        mockMvc.perform(get("/api/productos/{id}", productoId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.precio").value(129900.00))
                .andExpect(jsonPath("$.categoriaNombre").value("Herramientas y taller"));

        String actualizacion = """
                {
                  "referencia":"FER-001",
                  "nombre":"Taladro actualizado",
                  "descripcion":"Taladro percutor",
                  "precio":99900.00,
                  "activo":false,
                  "imagenUrl":"",
                  "categoriaId":%d
                }
                """.formatted(categoriaId);
        mockMvc.perform(put("/api/productos/{id}", productoId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(actualizacion))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Taladro actualizado"))
                .andExpect(jsonPath("$.activo").value(false))
                .andExpect(jsonPath("$.imagenUrl").value(org.hamcrest.Matchers.nullValue()));

        mockMvc.perform(delete("/api/categorias/{id}", categoriaId))
                .andExpect(status().isConflict());
        mockMvc.perform(delete("/api/productos/{id}", productoId))
                .andExpect(status().isNoContent());
        mockMvc.perform(delete("/api/categorias/{id}", categoriaId))
                .andExpect(status().isNoContent());
    }

    @Test
    @WithAnonymousUser
    void elCatalogoEsPublicoPeroNoSePuedeModificarSinSesion() throws Exception {
        mockMvc.perform(get("/api/productos")).andExpect(status().isOk());
        mockMvc.perform(get("/api/categorias")).andExpect(status().isOk());
        mockMvc.perform(post("/api/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Pinturas\",\"activa\":true}"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(delete("/api/productos/1")).andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CLIENTE")
    void unClienteNoPuedeModificarElCatalogo() throws Exception {
        mockMvc.perform(delete("/api/productos/1")).andExpect(status().isForbidden());
    }

    @Test
    void unIdentificadorNoNumericoEsUnaSolicitudInvalida() throws Exception {
        mockMvc.perform(get("/api/productos/abc")).andExpect(status().isBadRequest());
    }

    @Test
    void rechazaReferenciasDuplicadasPreciosInvalidosYCategoriasInexistentes() throws Exception {
        long categoriaId = crearCategoria("Electricidad");
        String producto = """
                {
                  "referencia":"ELE-001",
                  "nombre":"Cable",
                  "descripcion":"",
                  "precio":1500.00,
                  "activo":true,
                  "imagenUrl":"",
                  "categoriaId":%d
                }
                """.formatted(categoriaId);
        mockMvc.perform(post("/api/productos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(producto))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/productos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(producto.replace("ELE-001", "ele-001")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.mensaje").value(containsString("referencia")));
        mockMvc.perform(post("/api/productos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(producto.replace("1500.00", "-1.00")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores.precio").exists());
        mockMvc.perform(post("/api/productos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(producto.replace("ELE-001", "ELE-002")
                                .replace(String.valueOf(categoriaId), "999999")))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/productos/999999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void evitaNombresDuplicadosEnCategorias() throws Exception {
        crearCategoria("Pinturas");
        mockMvc.perform(post("/api/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nombre":"pinturas","descripcion":"Duplicada","activa":true}
                                """))
                .andExpect(status().isConflict());
    }

    private long crearCategoria(String nombre) throws Exception {
        MvcResult resultado = mockMvc.perform(post("/api/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nombre":"%s","descripcion":"Categoria de prueba","activa":true}
                                """.formatted(nombre)))
                .andExpect(status().isCreated())
                .andReturn();
        return idDeLocation(resultado);
    }

    private long idDeLocation(MvcResult resultado) {
        String location = resultado.getResponse().getHeader("Location");
        return Long.parseLong(location.substring(location.lastIndexOf('/') + 1));
    }
}
