package com.ferrix.inventario.controller;

import com.ferrix.inventario.dto.AjusteRequest;
import com.ferrix.inventario.dto.MovimientoRequest;
import com.ferrix.inventario.dto.MovimientoResponse;
import com.ferrix.inventario.service.MovimientoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/inventario/producto/{productoId}")
public class MovimientoController {

    private final MovimientoService movimientoService;

    public MovimientoController(MovimientoService movimientoService) {
        this.movimientoService = movimientoService;
    }

    @PostMapping("/entradas")
    @ResponseStatus(HttpStatus.CREATED)
    public MovimientoResponse registrarEntrada(
            @PathVariable Long productoId, @Valid @RequestBody MovimientoRequest request) {
        return movimientoService.registrarEntrada(productoId, request);
    }

    @PostMapping("/salidas")
    @ResponseStatus(HttpStatus.CREATED)
    public MovimientoResponse registrarSalida(
            @PathVariable Long productoId, @Valid @RequestBody MovimientoRequest request) {
        return movimientoService.registrarSalida(productoId, request);
    }

    @PostMapping("/ajustes")
    @ResponseStatus(HttpStatus.CREATED)
    public MovimientoResponse registrarAjuste(
            @PathVariable Long productoId, @Valid @RequestBody AjusteRequest request) {
        return movimientoService.registrarAjuste(productoId, request);
    }

    @GetMapping("/movimientos")
    public List<MovimientoResponse> historial(@PathVariable Long productoId) {
        return movimientoService.historial(productoId);
    }
}
