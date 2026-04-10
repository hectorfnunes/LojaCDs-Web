package loja_cds_web.service;

import loja_cds_web.model.Funcionario;
import loja_cds_web.repository.FuncionarioRepository;
import org.springframework.stereotype.Service;
import java.sql.SQLException;
import java.util.List;

@Service
public class FuncionarioService {

    private final FuncionarioRepository repository;

    public FuncionarioService(FuncionarioRepository repository) {
        this.repository = repository;
    }

    public List<Funcionario> listar() throws SQLException {
        return repository.listar();
    }

    public Funcionario buscarPorId(int id) throws SQLException {
        return repository.buscarPorId(id);
    }

    public void cadastrar(Funcionario f) throws SQLException {
        if (f.getNome() == null || f.getNome().isBlank())
            throw new IllegalArgumentException("Nome é obrigatório.");
        if (f.getCargo() == null || f.getCargo().isBlank())
            throw new IllegalArgumentException("Cargo é obrigatório.");
        if (f.getSalario() <= 0)
            throw new IllegalArgumentException("Salário deve ser maior que zero.");
        repository.inserir(f);
    }

    public void atualizar(Funcionario f) throws SQLException {
        repository.atualizar(f);
    }

    public void deletar(int id) throws SQLException {
        repository.deletar(id);
    }
}