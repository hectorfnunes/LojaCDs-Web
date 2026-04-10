package loja_cds_web.controller;

import loja_cds_web.model.CD;
import loja_cds_web.service.CDService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cds")
@CrossOrigin(origins = "*")
public class CDController {

    private final CDService service;

    public CDController(CDService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<?> listar(@RequestParam(required = false) String filtro) {
        try {
            List<CD> lista = service.listar(filtro);
            return ResponseEntity.ok(lista);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("erro", e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(@PathVariable int id) {
        try {
            CD cd = service.buscarPorId(id);
            if (cd == null)
                return ResponseEntity.status(404).body(Map.of("erro", "CD não encontrado."));
            return ResponseEntity.ok(cd);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("erro", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> cadastrar(@RequestBody CD cd) {
        try {
            service.cadastrar(cd);
            return ResponseEntity.ok(Map.of("mensagem", "CD cadastrado com sucesso!"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("erro", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("erro", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable int id, @RequestBody CD cd) {
        try {
            cd.setId(id);
            service.atualizar(cd);
            return ResponseEntity.ok(Map.of("mensagem", "CD atualizado com sucesso!"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("erro", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("erro", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletar(@PathVariable int id) {
        try {
            service.deletar(id);
            return ResponseEntity.ok(Map.of("mensagem", "CD excluído com sucesso!"));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("erro", e.getMessage()));
        }
    }
}