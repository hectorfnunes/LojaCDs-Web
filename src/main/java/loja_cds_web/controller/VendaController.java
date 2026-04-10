package loja_cds_web.controller;

import loja_cds_web.model.VendaHeader;
import loja_cds_web.model.VendaItem;
import loja_cds_web.repository.Conexao;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.sql.*;
import java.util.*;

@RestController
@RequestMapping("/api/vendas")
@CrossOrigin(origins = "*")
public class VendaController {

    @GetMapping
    public ResponseEntity<?> listar() {
        try {
            List<VendaHeader> lista = new ArrayList<>();
            String sql = "SELECT * FROM vendas_header ORDER BY data_hora DESC";
            try (Connection c = Conexao.getConexao();
                 PreparedStatement ps = c.prepareStatement(sql);
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) lista.add(mapearHeader(rs));
            }
            return ResponseEntity.ok(lista);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("erro", e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> detalhe(@PathVariable int id) {
        try (Connection c = Conexao.getConexao()) {
            String sqlH = "SELECT vh.id, vh.data_hora, vh.total, vh.qnt_itens, " +
                          "cl.nome AS nome_cliente, f.nome AS nome_funcionario " +
                          "FROM vendas_header vh " +
                          "LEFT JOIN clientes cl ON cl.id = vh.id_cliente " +
                          "JOIN funcionarios f ON f.id = vh.id_funcionario " +
                          "WHERE vh.id = ?";
            Map<String, Object> detalhe = new HashMap<>();
            try (PreparedStatement ps = c.prepareStatement(sqlH)) {
                ps.setInt(1, id);
                try (ResultSet rs = ps.executeQuery()) {
                    if (!rs.next())
                        return ResponseEntity.status(404).body(Map.of("erro", "Venda não encontrada."));
                    detalhe.put("id",             rs.getInt("id"));
                    detalhe.put("dataHora",        rs.getString("data_hora"));
                    detalhe.put("total",           rs.getBigDecimal("total"));
                    detalhe.put("qntItens",        rs.getInt("qnt_itens"));
                    detalhe.put("nomeCliente",     rs.getString("nome_cliente") != null
                                                   ? rs.getString("nome_cliente") : "Sem cliente");
                    detalhe.put("nomeFuncionario", rs.getString("nome_funcionario"));
                }
            }

            String sqlI = "SELECT vi.quantidade, vi.subtotal, cd.titulo, cd.artista, cd.preco " +
                          "FROM vendas_itens vi " +
                          "JOIN cds cd ON cd.id = vi.id_cd " +
                          "WHERE vi.id_venda = ?";
            List<Map<String, Object>> itens = new ArrayList<>();
            try (PreparedStatement ps = c.prepareStatement(sqlI)) {
                ps.setInt(1, id);
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        Map<String, Object> item = new HashMap<>();
                        item.put("titulo",     rs.getString("titulo"));
                        item.put("artista",    rs.getString("artista"));
                        item.put("precoUnit",  rs.getBigDecimal("preco"));
                        item.put("quantidade", rs.getInt("quantidade"));
                        item.put("subtotal",   rs.getBigDecimal("subtotal"));
                        itens.add(item);
                    }
                }
            }
            detalhe.put("itens", itens);
            return ResponseEntity.ok(detalhe);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("erro", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> registrar(@RequestBody VendaHeader venda) {
        try (Connection c = Conexao.getConexao()) {
            c.setAutoCommit(false);
            try {
                String sqlHeader = "INSERT INTO vendas_header (id_cliente, id_funcionario) VALUES (?, ?)";
                int idVenda;
                try (PreparedStatement ps = c.prepareStatement(sqlHeader, Statement.RETURN_GENERATED_KEYS)) {
                    if (venda.getIdCliente() != null)
                        ps.setInt(1, venda.getIdCliente());
                    else
                        ps.setNull(1, Types.INTEGER);
                    ps.setInt(2, venda.getIdFuncionario());
                    ps.executeUpdate();
                    try (ResultSet rs = ps.getGeneratedKeys()) {
                        rs.next();
                        idVenda = rs.getInt(1);
                    }
                }
                String sqlItem    = "INSERT INTO vendas_itens (id_venda,id_cd,quantidade,subtotal) VALUES (?,?,?,?)";
                String sqlEstoque = "UPDATE cds SET estoque = estoque - ? WHERE id = ?";
                for (VendaItem item : venda.getItens()) {
                    try (PreparedStatement ps = c.prepareStatement(sqlItem)) {
                        ps.setInt(1, idVenda);
                        ps.setInt(2, item.getIdCd());
                        ps.setInt(3, item.getQuantidade());
                        ps.setBigDecimal(4, item.getSubtotal());
                        ps.executeUpdate();
                    }
                    try (PreparedStatement ps = c.prepareStatement(sqlEstoque)) {
                        ps.setInt(1, item.getQuantidade());
                        ps.setInt(2, item.getIdCd());
                        ps.executeUpdate();
                    }
                }
                c.commit();
                return ResponseEntity.ok(Map.of("mensagem", "Venda registrada!", "id", idVenda));
            } catch (Exception e) {
                c.rollback();
                throw e;
            }
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("erro", e.getMessage()));
        }
    }

    private VendaHeader mapearHeader(ResultSet rs) throws SQLException {
        VendaHeader v = new VendaHeader();
        v.setId(rs.getInt("id"));
        v.setDataHora(rs.getString("data_hora"));
        v.setIdCliente(rs.getObject("id_cliente") != null ? rs.getInt("id_cliente") : null);
        v.setIdFuncionario(rs.getInt("id_funcionario"));
        v.setTotal(rs.getBigDecimal("total"));
        v.setQntItens(rs.getInt("qnt_itens"));
        return v;
    }
}