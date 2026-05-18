package com.integrado2.controller;

import com.integrado2.dto.ApiResponse;
import com.integrado2.enums.Local;
import com.integrado2.enums.Producto;
import com.integrado2.enums.Vendedor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/enums")
public class EnumsController {

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getEnums() {
        return ResponseEntity.ok(ApiResponse.ok("Opciones disponibles", Map.of(
                "vendedores", Vendedor.values(),
                "locales", Local.values(),
                "productos", Producto.values()
        )));
    }
}
