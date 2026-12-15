package com.ferrix.compras.service;

import com.ferrix.compras.client.InventarioClient;
import com.ferrix.compras.client.ProductoClient;
import com.ferrix.compras.entity.Compra;
import com.ferrix.compras.entity.EstadoCompra;
import com.ferrix.compras.exception.ConflictoException;
import com.ferrix.compras.repository.CompraRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.math.BigDecimal;
import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verifyNoInteractions;

@SpringBootTest
class ReintentoComprasTest {

    @Autowired
    private CompraService compraService;

    @Autowired
    private CompraRepository compraRepository;

    @MockitoBean
    private ProductoClient productoClient;

    @MockitoBean
    private InventarioClient inventarioClient;

    private Long id;

    @BeforeEach
    void crearCompraPendiente() {
        compraRepository.deleteAll();
        Compra compra = new Compra(1L, "ana@ferrix.test");
        compra.agregarDetalle(1L, "FER-001", "Taladro", new BigDecimal("10.00"), 2);
        id = compraRepository.save(compra).getId();
    }

    @Test
    void confirmaLaPendienteCuandoInventarioVuelve() {
        compraService.reintentarPendientesAnterioresA(Instant.now().plusSeconds(1));

        Compra compra = compraRepository.findConDetallesById(id).orElseThrow();
        assertThat(compra.getEstado()).isEqualTo(EstadoCompra.CONFIRMADA);
        assertThat(compra.getDetalles()).hasSize(1);
    }

    @Test
    void rechazaLaPendienteSiYaNoHayStock() {
        doThrow(new ConflictoException("Stock insuficiente")).when(inventarioClient).descontar(any());

        compraService.reintentarPendientesAnterioresA(Instant.now().plusSeconds(1));

        Compra compra = compraRepository.findConDetallesById(id).orElseThrow();
        assertThat(compra.getEstado()).isEqualTo(EstadoCompra.RECHAZADA);
        assertThat(compra.getMotivoRechazo()).isEqualTo("Stock insuficiente");
    }

    @Test
    void noTocaLasComprasRecientes() {
        compraService.reintentarPendientes();

        verifyNoInteractions(inventarioClient);
    }
}
