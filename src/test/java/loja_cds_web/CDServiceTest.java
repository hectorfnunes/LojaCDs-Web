package loja_cds_web;

import loja_cds_web.model.CD;
import loja_cds_web.service.CDService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import static org.junit.jupiter.api.Assertions.*;

public class CDServiceTest {

    private CDService service;
    private FakeCDRepository fakeRepo;

    @BeforeEach
    public void setUp() {
        fakeRepo = new FakeCDRepository();
        service = new CDService(fakeRepo);
    }

    private CD cdValido() {
        CD cd = new CD();
        cd.setTitulo("Abbey Road");
        cd.setArtista("The Beatles");
        cd.setGenero("Rock");
        cd.setAno(1969);
        cd.setPreco(new BigDecimal("39.90"));
        cd.setEstoque(10);
        return cd;
    }

    @Test
    public void testCadastrarCDValido() throws Exception {
        // CT-U10
        service.cadastrar(cdValido());
        assertEquals(1, fakeRepo.totalCadastrados());
    }

    @Test
    public void testTituloNuloLancaExcecao() {
        // CT-U11
        CD cd = cdValido(); cd.setTitulo(null);
        assertThrows(IllegalArgumentException.class, () -> service.cadastrar(cd));
    }

    @Test
    public void testTituloBrancoLancaExcecao() {
        // CT-U12
        CD cd = cdValido(); cd.setTitulo("   ");
        assertThrows(IllegalArgumentException.class, () -> service.cadastrar(cd));
    }

    @Test
    public void testPrecoNuloLancaExcecao() {
        // CT-U13
        CD cd = cdValido(); cd.setPreco(null);
        assertThrows(IllegalArgumentException.class, () -> service.cadastrar(cd));
    }

    @Test
    public void testPrecoZeroLancaExcecao() {
        // CT-U14
        CD cd = cdValido(); cd.setPreco(new BigDecimal("0.00"));
        assertThrows(IllegalArgumentException.class, () -> service.cadastrar(cd));
    }

    @Test
    public void testPrecoNegativoLancaExcecao() {
        // CT-U15
        CD cd = cdValido(); cd.setPreco(new BigDecimal("-1.00"));
        assertThrows(IllegalArgumentException.class, () -> service.cadastrar(cd));
    }

    @Test
    public void testEstoqueNegativoLancaExcecao() {
        // CT-U16
        CD cd = cdValido(); cd.setEstoque(-1);
        assertThrows(IllegalArgumentException.class, () -> service.cadastrar(cd));
    }

    @Test
    public void testEstoqueZeroPermitido() throws Exception {
        // CT-U17
        CD cd = cdValido(); cd.setEstoque(0);
        service.cadastrar(cd);
        assertEquals(1, fakeRepo.totalCadastrados());
    }
}