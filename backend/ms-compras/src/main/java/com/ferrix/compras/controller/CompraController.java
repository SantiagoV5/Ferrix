package com.ferrix.compras.controller;

import com.ferrix.compras.dto.CompraRequest;
import com.ferrix.compras.dto.CompraResponse;
import com.ferrix.compras.security.Comprador;
import com.ferrix.compras.service.CompraService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/compras")
public class CompraController {

    private final CompraService compraService;

    public CompraController(CompraService compraService) {
        this.compraService = compraService;
    }

    @PostMapping
    public ResponseEntity<CompraResponse> crear(
            @Valid @RequestBody CompraRequest request, @AuthenticationPrincipal Comprador comprador) {
        CompraResponse creada = compraService.crear(request, comprador);
        URI ubicacion = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(creada.id())
                .toUri();
        return ResponseEntity.created(ubicacion).body(creada);
    }

    @GetMapping
    public List<CompraResponse> listarTodas() {
        return compraService.listarTodas();
    }

    @GetMapping("/mias")
    public List<CompraResponse> listarMias(@AuthenticationPrincipal Comprador comprador) {
        return compraService.listarDe(comprador);
    }

    @GetMapping("/{id}")
    public CompraResponse buscarPorId(@PathVariable Long id, @AuthenticationPrincipal Comprador comprador) {
        return compraService.buscarPorId(id, comprador);
    }
}
