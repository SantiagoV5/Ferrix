package com.ferrix.inventario.controller;

import com.ferrix.inventario.client.ProductoClient;
import com.ferrix.inventario.repository.DescuentoCompraRepository;
import com.ferrix.inventario.repository.InventarioRepository;
import com.ferrix.inventario.repository.MovimientoInventarioRepository;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.Instant;
import java.util.Date;
import java.util.List;

import static org.mockito.Mockito.doThrow;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class InventarioApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private InventarioRepository inventarioRepository;

    @Autowired
    private MovimientoInventarioRepository movimientoRepository;

    @Autowired
    private DescuentoCompraRepository descuentoRepository;

    @MockitoBean
    private ProductoClient productoClient;

    @Value("${jwt.secret}")
    private String secret;

    @BeforeEach
    void limpiarDatos() {
        descuentoRepository.deleteAll();
        movimientoRepository.deleteAll();
        inventarioRepository.deleteAll();
    }

    @Test
    void crearRegistraElMovimientoInicial() throws Exception {
        crearInventario(1, 10, 3)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.estado").value("DISPONIBLE"));

        admin(get("/api/inventario/producto/1/movimientos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].tipo").value("ENTRADA"))
                .andExpect(jsonPath("$[0].motivo").value("Inventario inicial"));
    }

    @Test
    void rechazaUnProductoInexistente() throws Exception {
        doThrow(new EntityNotFoundException("No existe el producto"))
                .when(productoClient).verificarQueExiste(999L);

        crearInventario(999, 5, 1).andExpect(status().isNotFound());
    }

    @Test
    void rechazaUnInventarioDuplicado() throws Exception {
        crearInventario(1, 10, 3).andExpect(status().isCreated());

        crearInventario(1, 4, 1).andExpect(status().isConflict());
    }

    @Test
    void noPermiteSacarMasDeLoQueHay() throws Exception {
        crearInventario(1, 2, 1).andExpect(status().isCreated());

        movimiento("salidas", "{\"cantidad\":5,\"motivo\":\"Venta\"}").andExpect(status().isConflict());

        admin(get("/api/inventario/producto/1")).andExpect(jsonPath("$.cantidad").value(2));
    }

    @Test
    void entradasYSalidasActualizanElStock() throws Exception {
        crearInventario(1, 10, 3).andExpect(status().isCreated());

        movimiento("salidas", "{\"cantidad\":8,\"motivo\":\"Venta\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.cantidadResultante").value(2));
        admin(get("/api/inventario/stock-bajo")).andExpect(jsonPath("$[0].productoId").value(1));

        movimiento("entradas", "{\"cantidad\":20,\"motivo\":\"Reposicion\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.cantidadResultante").value(22));
    }

    @Test
    void rechazaCantidadesNoPositivas() throws Exception {
        crearInventario(1, 10, 3).andExpect(status().isCreated());

        movimiento("entradas", "{\"cantidad\":0,\"motivo\":\"Error\"}").andExpect(status().isBadRequest());
        movimiento("salidas", "{\"cantidad\":-4,\"motivo\":\"Error\"}").andExpect(status().isBadRequest());
    }

    @Test
    void unAjusteACeroDejaElProductoAgotado() throws Exception {
        crearInventario(1, 10, 3).andExpect(status().isCreated());

        movimiento("ajustes", "{\"cantidadReal\":0,\"motivo\":\"Conteo\"}").andExpect(status().isCreated());

        admin(get("/api/inventario/agotados")).andExpect(jsonPath("$[0].estado").value("AGOTADO"));
    }

    @Test
    void actualizaElStockMinimo() throws Exception {
        crearInventario(1, 10, 3).andExpect(status().isCreated());
        Long id = inventarioRepository.findByProductoId(1L).orElseThrow().getId();

        admin(put("/api/inventario/" + id)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"stockMinimo\":15}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("STOCK_BAJO"));
    }

    @Test
    void soloEliminaInventariosSinExistencias() throws Exception {
        crearInventario(1, 5, 1).andExpect(status().isCreated());
        Long id = inventarioRepository.findByProductoId(1L).orElseThrow().getId();

        admin(delete("/api/inventario/" + id)).andExpect(status().isConflict());

        movimiento("ajustes", "{\"cantidadReal\":0,\"motivo\":\"Baja\"}").andExpect(status().isCreated());
        admin(delete("/api/inventario/" + id)).andExpect(status().isNoContent());
    }

    @Test
    void aplicaLosPermisosPorRol() throws Exception {
        crearInventario(1, 10, 3).andExpect(status().isCreated());
        String cliente = "Bearer " + token("ROLE_CLIENTE");

        mockMvc.perform(get("/api/inventario")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/inventario/producto/1").header("Authorization", cliente))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/inventario/producto/1/salidas")
                        .header("Authorization", cliente)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"cantidad\":1,\"motivo\":\"Intento\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void descuentaTodaLaCompraUnaSolaVez() throws Exception {
        crearInventario(1, 10, 3).andExpect(status().isCreated());
        crearInventario(2, 5, 1).andExpect(status().isCreated());
        String compra = "{\"compraId\":7,\"items\":[{\"productoId\":1,\"cantidad\":4},{\"productoId\":2,\"cantidad\":5}]}";

        descontar("clave-de-pruebas", compra).andExpect(status().isNoContent());
        descontar("clave-de-pruebas", compra).andExpect(status().isNoContent());

        mockMvc.perform(get("/api/inventario/disponibilidad").param("productoIds", "1,2,99"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[?(@.productoId == 1)].cantidad").value(6))
                .andExpect(jsonPath("$[?(@.productoId == 2)].estado").value("AGOTADO"));
    }

    @Test
    void noDescuentaNadaSiFaltaUnProducto() throws Exception {
        crearInventario(1, 10, 3).andExpect(status().isCreated());
        crearInventario(2, 1, 1).andExpect(status().isCreated());

        descontar("clave-de-pruebas",
                "{\"compraId\":8,\"items\":[{\"productoId\":1,\"cantidad\":4},{\"productoId\":2,\"cantidad\":2}]}")
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.productoId").value(2))
                .andExpect(jsonPath("$.disponibles").value(1));

        admin(get("/api/inventario/producto/1")).andExpect(jsonPath("$.cantidad").value(10));
        admin(get("/api/inventario/producto/1/movimientos")).andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void elDescuentoInternoExigeLaClaveCompartida() throws Exception {
        String compra = "{\"compraId\":9,\"items\":[{\"productoId\":1,\"cantidad\":1}]}";

        descontar("otra-clave", compra).andExpect(status().isUnauthorized());
        admin(post("/interno/inventario/descuentos").contentType(MediaType.APPLICATION_JSON).content(compra))
                .andExpect(status().isForbidden());
    }

    private ResultActions descontar(String clave, String cuerpo) throws Exception {
        return mockMvc.perform(post("/interno/inventario/descuentos")
                .header("X-Clave-Interna", clave)
                .contentType(MediaType.APPLICATION_JSON)
                .content(cuerpo));
    }

    private ResultActions crearInventario(long productoId, int cantidad, int stockMinimo) throws Exception {
        return admin(post("/api/inventario")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"productoId\":%d,\"cantidadInicial\":%d,\"stockMinimo\":%d}"
                        .formatted(productoId, cantidad, stockMinimo)));
    }

    private ResultActions movimiento(String tipo, String cuerpo) throws Exception {
        return admin(post("/api/inventario/producto/1/" + tipo)
                .contentType(MediaType.APPLICATION_JSON)
                .content(cuerpo));
    }

    private ResultActions admin(MockHttpServletRequestBuilder solicitud) throws Exception {
        return mockMvc.perform(solicitud.header("Authorization", "Bearer " + token("ROLE_ADMIN")));
    }

    private String token(String rol) {
        return Jwts.builder()
                .subject("prueba@ferrix.local")
                .claim("roles", List.of(rol))
                .expiration(Date.from(Instant.now().plusSeconds(600)))
                .signWith(Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret)))
                .compact();
    }
}
