package loja_cds_web;

import loja_cds_web.model.VendaItem;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import static org.junit.jupiter.api.Assertions.*;

public class VendaItemTest {

    @Test
    public void testSubtotalNormal() {
        // CT-U01: preço=10.00, qtd=2 → espera 20.00
        BigDecimal resultado = VendaItem.calcularSubtotal(new BigDecimal("10.00"), 2);
        assertEquals(new BigDecimal("20.00"), resultado);
    }

    @Test
    public void testSubtotalQuantidadeUm() {
        // CT-U02: preço=29.90, qtd=1 → espera 29.90
        BigDecimal resultado = VendaItem.calcularSubtotal(new BigDecimal("29.90"), 1);
        assertEquals(new BigDecimal("29.90"), resultado);
    }

    @Test
    public void testSubtotalDecimais() {
        // CT-U03: preço=12.99, qtd=3 → espera 38.97
        BigDecimal resultado = VendaItem.calcularSubtotal(new BigDecimal("12.99"), 3);
        assertEquals(new BigDecimal("38.97"), resultado);
    }

    @Test
    public void testSubtotalGrandeQuantidade() {
        // CT-U04: preço=5.00, qtd=100 → espera 500.00
        BigDecimal resultado = VendaItem.calcularSubtotal(new BigDecimal("5.00"), 100);
        assertEquals(new BigDecimal("500.00"), resultado);
    }

    @Test
    public void testPrecoNuloLancaExcecao() {
        // CT-U05
        assertThrows(IllegalArgumentException.class, () ->
            VendaItem.calcularSubtotal(null, 2));
    }

    @Test
    public void testPrecoZeroLancaExcecao() {
        // CT-U06
        assertThrows(IllegalArgumentException.class, () ->
            VendaItem.calcularSubtotal(new BigDecimal("0.00"), 2));
    }

    @Test
    public void testPrecoNegativoLancaExcecao() {
        // CT-U07
        assertThrows(IllegalArgumentException.class, () ->
            VendaItem.calcularSubtotal(new BigDecimal("-5.00"), 2));
    }

    @Test
    public void testQuantidadeZeroLancaExcecao() {
        // CT-U08
        assertThrows(IllegalArgumentException.class, () ->
            VendaItem.calcularSubtotal(new BigDecimal("10.00"), 0));
    }

    @Test
    public void testQuantidadeNegativaLancaExcecao() {
        // CT-U09
        assertThrows(IllegalArgumentException.class, () ->
            VendaItem.calcularSubtotal(new BigDecimal("10.00"), -1));
    }
}