package loja_cds_web.service;

import loja_cds_web.model.Cliente;
import loja_cds_web.repository.ClienteRepository;
import org.springframework.stereotype.Service;
import java.sql.SQLException;
import java.util.List;

@Service
public class ClienteService {

    private final ClienteRepository repository;

    public ClienteService(ClienteRepository repository) {
        this.repository = repository;
    }

    public List<Cliente> listar() throws SQLException {
        return repository.listar();
    }

    public Cliente buscarPorId(int id) throws SQLException {
        return repository.buscarPorId(id);
    }

    public void cadastrar(Cliente c) throws SQLException {
        if (c.getNome() == null || c.getNome().isBlank())
            throw new IllegalArgumentException("Nome é obrigatório.");
        if (c.getCpf() == null || c.getCpf().isBlank())
            throw new IllegalArgumentException("CPF é obrigatório.");
        repository.inserir(c);
    }

    public void atualizar(Cliente c) throws SQLException {
        repository.atualizar(c);
    }

    public void deletar(int id) throws SQLException {
        repository.deletar(id);
    }
}