package com.ferrix.compras.controller;

import com.ferrix.compras.client.InventarioClient;
import com.ferrix.compras.client.ProductoCatalogo;
import com.ferrix.compras.client.ProductoClient;
import com.ferrix.compras.exception.ConflictoException;
import com.ferrix.compras.exception.ServicioNoDisponibleException;
import com.ferrix.compras.repository.CompraRepository;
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

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Date;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class CompraApiTest {

    private static final long ANA = 1;
    private static final long LUIS = 2;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CompraRepository compraRepository;

    @MockitoBean
    private ProductoClient productoClient;

    @MockitoBean
    private InventarioClient inventarioClient;

    @Value("${jwt.secret}")
    private String secret;

    @BeforeEach
    void preparar() {
        compraRepository.deleteAll();
        when(productoClient.obtener(1L)).thenReturn(
                new ProductoCatalogo(1L, "FER-001", "Taladro", new BigDecimal("129900.50"), true));
        when(productoClient.obtener(2L)).thenReturn(
                new ProductoCatalogo(2L, "FER-002", "Martillo", new BigDecimal("35000.00"), true));
        when(productoClient.obtener(3L)).thenReturn(
                new ProductoCatalogo(3L, "FER-003", "Retirado", new BigDecimal("1.00"), false));
        when(productoClient.obtener(99L)).thenThrow(new EntityNotFoundException("No existe el producto con ID 99"));
    }

    @Test
    void calculaLosTotalesConElPrecioDelCatalogo() throws Exception {
        comprar(ANA, """
                {"total":1,"items":[
                  {"productoId":1,"cantidad":2,"precioUnitario":1},
                  {"productoId":2,"cantidad":1},
                  {"productoId":2,"cantidad":2}]}
                """)
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", containsString("/api/compras/")))
                .andExpect(jsonPath("$.estado").value("CONFIRMADA"))
                .andExpect(jsonPath("$.usuarioId").value(ANA))
                .andExpect(jsonPath("$.total").value(364801.00))
                .andExpect(jsonPath("$.detalles.length()").value(2))
                .andExpect(jsonPath("$.detalles[0].precioUnitario").value(129900.50))
                .andExpect(jsonPath("$.detalles[1].cantidad").value(3))
                .andExpect(jsonPath("$.detalles[1].subtotal").value(105000.00));
    }

    @Test
    void rechazaLaCompraSinStockSuficiente() throws Exception {
        doThrow(new ConflictoException("Stock insuficiente")).when(inventarioClient).descontar(any());

        comprar(ANA, "{\"items\":[{\"productoId\":1,\"cantidad\":2}]}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.mensaje").value("Stock insuficiente"));

        consultar("/api/compras/mias", ANA, "ROLE_CLIENTE")
                .andExpect(jsonPath("$[0].estado").value("RECHAZADA"));
    }

    @Test
    void dejaLaCompraPendienteSiInventarioNoResponde() throws Exception {
        doThrow(new ServicioNoDisponibleException("caido")).when(inventarioClient).descontar(any());

        comprar(ANA, "{\"items\":[{\"productoId\":1,\"cantidad\":2}]}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.estado").value("PENDIENTE"));
    }

    @Test
    void rechazaProductosInexistentesORetirados() throws Exception {
        comprar(ANA, "{\"items\":[{\"productoId\":99,\"cantidad\":1}]}").andExpect(status().isNotFound());
        comprar(ANA, "{\"items\":[{\"productoId\":3,\"cantidad\":1}]}").andExpect(status().isConflict());

        verifyNoInteractions(inventarioClient);
        assertThat(compraRepository.count()).isZero();
    }

    @Test
    void validaLaSolicitud() throws Exception {
        comprar(ANA, "{\"items\":[]}").andExpect(status().isBadRequest());
        comprar(ANA, "{}").andExpect(status().isBadRequest());
        comprar(ANA, "{\"items\":[null]}").andExpect(status().isBadRequest());
        comprar(ANA, "{\"items\":[{\"productoId\":1,\"cantidad\":0}]}").andExpect(status().isBadRequest());
        comprar(ANA, "{\"items\":[{\"productoId\":1,\"cantidad\":-3}]}").andExpect(status().isBadRequest());
    }

    @Test
    void cadaClienteSoloVeSusCompras() throws Exception {
        comprar(ANA, "{\"items\":[{\"productoId\":1,\"cantidad\":1}]}").andExpect(status().isCreated());
        long id = compraRepository.findAll().getFirst().getId();

        consultar("/api/compras/" + id, ANA, "ROLE_CLIENTE").andExpect(status().isOk());
        consultar("/api/compras/" + id, LUIS, "ROLE_CLIENTE").andExpect(status().isNotFound());
        consultar("/api/compras/mias", LUIS, "ROLE_CLIENTE").andExpect(jsonPath("$.length()").value(0));
        consultar("/api/compras", LUIS, "ROLE_CLIENTE").andExpect(status().isForbidden());
        consultar("/api/compras", 9, "ROLE_ADMIN").andExpect(jsonPath("$.length()").value(1));
        consultar("/api/compras/" + id, 9, "ROLE_ADMIN").andExpect(status().isOk());
    }

    @Test
    void exigeUnTokenQueIdentifiqueAlUsuario() throws Exception {
        mockMvc.perform(get("/api/compras/mias")).andExpect(status().isUnauthorized());
        consultar("/api/compras/mias", null, "ROLE_CLIENTE").andExpect(status().isUnauthorized());
    }

    private ResultActions comprar(long usuarioId, String cuerpo) throws Exception {
        return mockMvc.perform(post("/api/compras")
                .header("Authorization", "Bearer " + token(usuarioId, "ROLE_CLIENTE"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(cuerpo));
    }

    private ResultActions consultar(String ruta, Number usuarioId, String rol) throws Exception {
        return mockMvc.perform(get(ruta).header("Authorization", "Bearer " + token(usuarioId, rol)));
    }

    private String token(Number usuarioId, String rol) {
        return Jwts.builder()
                .subject("prueba@ferrix.local")
                .claim("id", usuarioId)
                .claim("roles", List.of(rol))
                .expiration(Date.from(Instant.now().plusSeconds(600)))
                .signWith(Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret)))
                .compact();
    }
}
