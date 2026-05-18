package com.integrado2.service;

import com.integrado2.dto.VentaRequest;
import com.integrado2.dto.VentaResponse;
import com.integrado2.entity.User;
import com.integrado2.entity.Venta;
import com.integrado2.exception.ResourceNotFoundException;
import com.integrado2.repository.UserRepository;
import com.integrado2.repository.VentaRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class VentaService {

    private final VentaRepository ventaRepository;
    private final UserRepository userRepository;

    public VentaService(VentaRepository ventaRepository, UserRepository userRepository) {
        this.ventaRepository = ventaRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public VentaResponse registrarVenta(VentaRequest request) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario autenticado no encontrado"));

        Venta venta = new Venta();
        venta.setVendedor(request.getVendedor());
        venta.setFechaVenta(request.getFechaVenta());
        venta.setLocal(request.getLocal());
        venta.setProducto(request.getProducto());
        venta.setValorTotal(request.getValorTotal());
        venta.setRegistradoPor(user);

        return toResponse(ventaRepository.save(venta));
    }

    public List<VentaResponse> listarVentas() {
        return ventaRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private VentaResponse toResponse(Venta venta) {
        VentaResponse r = new VentaResponse();
        r.setId(venta.getId());
        r.setVendedor(venta.getVendedor());
        r.setFechaVenta(venta.getFechaVenta());
        r.setLocal(venta.getLocal());
        r.setProducto(venta.getProducto());
        r.setValorTotal(venta.getValorTotal());
        r.setRegistradoPor(venta.getRegistradoPor() != null ? venta.getRegistradoPor().getUsername() : null);
        r.setCreadoEn(venta.getCreadoEn());
        return r;
    }
}
