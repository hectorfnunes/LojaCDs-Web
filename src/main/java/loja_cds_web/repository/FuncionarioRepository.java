package loja_cds_web.repository;

import loja_cds_web.model.Funcionario;
import org.springframework.stereotype.Repository;
import java.sql.*;
import java.util.*;

@Repository
public class FuncionarioRepository {

    private Funcionario mapear(ResultSet rs) throws SQLException {
        Funcionario f = new Funcionario();
        f.setId(rs.getInt("id"));
        f.setNome(rs.getString("nome"));
        f.setCpf(rs.getString("cpf"));
        f.setCargo(rs.getString("cargo"));
        f.setSalario(rs.getDouble("salario"));
        // senha nunca é retornada para o front-end
        return f;
    }

    public List<Funcionario> listar() throws SQLException {
        List<Funcionario> lista = new ArrayList<>();
        String sql = "SELECT * FROM funcionarios";
        try (Connection c = Conexao.getConexao();
             PreparedStatement ps = c.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) lista.add(mapear(rs));
        }
        return lista;
    }

    public Funcionario buscarPorId(int id) throws SQLException {
        String sql = "SELECT * FROM funcionarios WHERE id=?";
        try (Connection c = Conexao.getConexao();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapear(rs) : null;
            }
        }
    }

    public Funcionario buscarPorCpf(String cpf) throws SQLException {
        String sql = "SELECT * FROM funcionarios WHERE cpf=?";
        try (Connection c = Conexao.getConexao();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, cpf);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapear(rs) : null;
            }
        }
    }

    public Funcionario autenticar(String cpf, String senha) throws SQLException {
        String sql = "SELECT * FROM funcionarios WHERE cpf=? AND senha=?";
        try (Connection c = Conexao.getConexao();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, cpf);
            ps.setString(2, senha);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapear(rs) : null;
            }
        }
    }

    public void inserir(Funcionario f) throws SQLException {
    String sql = "INSERT INTO funcionarios (nome,cpf,cargo,salario,senha) VALUES (?,?,?,?,?)";
    try (Connection c = Conexao.getConexao();
         PreparedStatement ps = c.prepareStatement(sql)) {
        ps.setString(1, f.getNome());
        ps.setString(2, f.getCpf());
        ps.setString(3, f.getCargo());
        ps.setDouble(4, f.getSalario());
        ps.setString(5, f.getSenha() != null && !f.getSenha().isBlank() ? f.getSenha() : "1234");
        ps.executeUpdate();
    }
}

    public void atualizar(Funcionario f) throws SQLException {
        String sql = "UPDATE funcionarios SET nome=?,cpf=?,cargo=?,salario=? WHERE id=?";
        try (Connection c = Conexao.getConexao();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, f.getNome());
            ps.setString(2, f.getCpf());
            ps.setString(3, f.getCargo());
            ps.setDouble(4, f.getSalario());
            ps.setInt(5, f.getId());
            ps.executeUpdate();
        }
    }

    public void deletar(int id) throws SQLException {
        String sql = "DELETE FROM funcionarios WHERE id=?";
        try (Connection c = Conexao.getConexao();
             PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            ps.executeUpdate();
        }
    }
}