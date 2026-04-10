package loja_cds_web.model;

import java.math.BigDecimal;

public class VendaItem {
    private int idCd;
    private int quantidade;
    private BigDecimal subtotal;

    public VendaItem() {}

    public int getIdCd()                        { return idCd; }
    public void setIdCd(int i)                  { this.idCd = i; }
    public int getQuantidade()                  { return quantidade; }
    public void setQuantidade(int q)            { this.quantidade = q; }
    public BigDecimal getSubtotal()             { return subtotal; }
    public void setSubtotal(BigDecimal s)       { this.subtotal = s; }

    public static BigDecimal calcularSubtotal(BigDecimal preco, int quantidade) {
        if (preco == null || preco.compareTo(BigDecimal.ZERO) <= 0)
            throw new IllegalArgumentException("Preço deve ser maior que zero.");
        if (quantidade <= 0)
            throw new IllegalArgumentException("Quantidade deve ser maior que zero.");
        return preco.multiply(BigDecimal.valueOf(quantidade));
    }
}