package com.ferrix.inventario.controller;

import com.ferrix.inventario.dto.DescuentoCompraRequest;
import com.ferrix.inventario.service.DescuentoCompraService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

// Fuera de /api/inventario a proposito: el API Gateway reenvia todo ese prefijo y esta ruta es solo entre servicios
@RestController
@RequestMapping("/interno/inventario/descuentos")
public class DescuentoCompraController {

    private final DescuentoCompraService descuentoService;

    public DescuentoCompraController(DescuentoCompraService descuentoService) {
        this.descuentoService = descuentoService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void descontar(@Valid @RequestBody DescuentoCompraRequest request) {
        descuentoService.descontar(request);
    }
}
