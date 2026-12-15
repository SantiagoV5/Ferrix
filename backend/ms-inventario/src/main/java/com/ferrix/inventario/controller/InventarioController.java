package com.ferrix.inventario.controller;

import com.ferrix.inventario.dto.DisponibilidadResponse;
import com.ferrix.inventario.dto.InventarioRequest;
import com.ferrix.inventario.dto.InventarioResponse;
import com.ferrix.inventario.dto.StockMinimoRequest;
import com.ferrix.inventario.service.InventarioService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/inventario")
public class InventarioController {

    private final InventarioService inventarioService;

    public InventarioController(InventarioService inventarioService) {
        this.inventarioService = inventarioService;
    }

    @GetMapping
    public List<InventarioResponse> listar() {
        return inventarioService.listar();
    }

    @GetMapping("/disponibilidad")
    public List<DisponibilidadResponse> consultarDisponibilidad(@RequestParam List<Long> productoIds) {
        return inventarioService.consultarDisponibilidad(productoIds);
    }

    @GetMapping("/stock-bajo")
    public List<InventarioResponse> listarStockBajo() {
        return inventarioService.listarStockBajo();
    }

    @GetMapping("/agotados")
    public List<InventarioResponse> listarAgotados() {
        return inventarioService.listarAgotados();
    }

    @GetMapping("/{id}")
    public InventarioResponse buscarPorId(@PathVariable Long id) {
        return inventarioService.buscarPorId(id);
    }

    @GetMapping("/producto/{productoId}")
    public InventarioResponse buscarPorProducto(@PathVariable Long productoId) {
        return inventarioService.buscarPorProducto(productoId);
    }

    @PostMapping
    public ResponseEntity<InventarioResponse> crear(@Valid @RequestBody InventarioRequest request) {
        InventarioResponse creado = inventarioService.crear(request);
        URI ubicacion = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(creado.id())
                .toUri();
        return ResponseEntity.created(ubicacion).body(creado);
    }

    @PutMapping("/{id}")
    public InventarioResponse actualizar(@PathVariable Long id, @Valid @RequestBody StockMinimoRequest request) {
        return inventarioService.actualizarStockMinimo(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        inventarioService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
