package com.integrado2.controller;

import com.integrado2.dto.ApiResponse;
import com.integrado2.dto.VentaRequest;
import com.integrado2.dto.VentaResponse;
import com.integrado2.service.VentaService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ventas")
public class VentaController {

    private final VentaService ventaService;

    public VentaController(VentaService ventaService) {
        this.ventaService = ventaService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<VentaResponse>> registrarVenta(@Valid @RequestBody VentaRequest request) {
        VentaResponse response = ventaService.registrarVenta(request);
        return ResponseEntity.ok(ApiResponse.ok("Venta registrada exitosamente", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<VentaResponse>>> listarVentas() {
        return ResponseEntity.ok(ApiResponse.ok("Ventas obtenidas", ventaService.listarVentas()));
    }
}
