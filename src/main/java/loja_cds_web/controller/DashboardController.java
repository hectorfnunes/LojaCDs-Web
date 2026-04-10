package loja_cds_web.controller;

import loja_cds_web.repository.Conexao;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.sql.*;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*")
public class DashboardController {

    @GetMapping("/stats")
    public ResponseEntity<?> stats() {
        try (Connection c = Conexao.getConexao()) {
            int cds    = contar(c, "SELECT COUNT(*) FROM cds");
            int clientes = contar(c, "SELECT COUNT(*) FROM clientes");
            int funcs  = contar(c, "SELECT COUNT(*) FROM funcionarios");
            int vendas = contar(c, "SELECT COUNT(*) FROM vendas_header");
            return ResponseEntity.ok(Map.of(
                "cds",          cds,
                "clientes",     clientes,
                "funcionarios", funcs,
                "vendas",       vendas
            ));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("erro", e.getMessage()));
        }
    }

    private int contar(Connection c, String sql) throws SQLException {
        try (PreparedStatement ps = c.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            return rs.next() ? rs.getInt(1) : 0;
        }
    }
}