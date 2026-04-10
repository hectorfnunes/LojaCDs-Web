package loja_cds_web.service;

import loja_cds_web.model.Funcionario;
import loja_cds_web.repository.FuncionarioRepository;
import org.springframework.stereotype.Service;
import java.sql.SQLException;
import java.util.HashMap;
import java.util.Map;

@Service
public class AuthService {

    private final FuncionarioRepository repository;

    public AuthService(FuncionarioRepository repository) {
        this.repository = repository;
    }

    public Map<String, String> login(String cpf, String senha) throws SQLException {
        Funcionario f = repository.autenticar(cpf, senha);
        if (f == null) return null;

        Map<String, String> usuario = new HashMap<>();
        usuario.put("id",    String.valueOf(f.getId()));
        usuario.put("nome",  f.getNome());
        usuario.put("cargo", f.getCargo());
        usuario.put("cpf",   f.getCpf());
        return usuario;
    }
}