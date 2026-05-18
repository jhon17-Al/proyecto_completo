package com.integrado2.dto;

import com.integrado2.enums.Local;
import com.integrado2.enums.Producto;
import com.integrado2.enums.Vendedor;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDate;

public class VentaRequest {

    @NotNull(message = "El vendedor es obligatorio")
    private Vendedor vendedor;

    @NotNull(message = "La fecha de venta es obligatoria")
    private LocalDate fechaVenta;

    @NotNull(message = "El local es obligatorio")
    private Local local;

    @NotNull(message = "El producto es obligatorio")
    private Producto producto;

    @NotNull(message = "El valor total es obligatorio")
    @Positive(message = "El valor total debe ser mayor a cero")
    private BigDecimal valorTotal;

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
}
