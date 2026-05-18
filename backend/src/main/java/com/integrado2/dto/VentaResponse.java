package com.integrado2.dto;

import com.integrado2.enums.Local;
import com.integrado2.enums.Producto;
import com.integrado2.enums.Vendedor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class VentaResponse {
    private Long id;
    private Vendedor vendedor;
    private LocalDate fechaVenta;
    private Local local;
    private Producto producto;
    private BigDecimal valorTotal;
    private String registradoPor;
    private LocalDateTime creadoEn;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Vendedor getVendedor() { return vendedor; }
    public void setVendedor(Vendedor vendedor) { this.vendedor = vendedor; }

    public LocalDate getFechaVenta() { return fechaVenta; }
    public void setFechaVenta(LocalDate fechaVenta) { this.fechaVenta = fechaVenta; }

    public Local getLocal() { return local; }
    public void setLocal(Local local) { this.local = local; }

    public Producto getProducto() { return producto; }
    public void setProducto(Producto producto) { this.producto = producto; }

    public BigDecimal getValorTotal() { return valorTotal; }
    public void setValorTotal(BigDecimal valorTotal) { this.valorTotal = valorTotal; }

    public String getRegistradoPor() { return registradoPor; }
    public void setRegistradoPor(String registradoPor) { this.registradoPor = registradoPor; }

    public LocalDateTime getCreadoEn() { return creadoEn; }
    public void setCreadoEn(LocalDateTime creadoEn) { this.creadoEn = creadoEn; }
}
