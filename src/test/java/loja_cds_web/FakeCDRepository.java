package loja_cds_web;

import loja_cds_web.model.CD;
import loja_cds_web.repository.CDRepository;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class FakeCDRepository extends CDRepository {

    private final List<CD> banco = new ArrayList<>();

    @Override
    public void inserir(CD cd) throws SQLException {
        banco.add(cd);
    }

    @Override
    public List<CD> listar(String filtro) throws SQLException {
        return new ArrayList<>(banco);
    }

    @Override
    public CD buscarPorId(int id) throws SQLException {
        return banco.stream().filter(c -> c.getId() == id).findFirst().orElse(null);
    }

    @Override
    public void atualizar(CD cd) throws SQLException {}

    @Override
    public void deletar(int id) throws SQLException {
        banco.removeIf(c -> c.getId() == id);
    }

    public int totalCadastrados() {
        return banco.size();
    }
}