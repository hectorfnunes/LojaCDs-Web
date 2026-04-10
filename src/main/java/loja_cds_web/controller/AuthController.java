package loja_cds_web.controller;

import loja_cds_web.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService service;

    public AuthController(AuthService service) {
        this.service = service;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        try {
            String cpf   = body.get("cpf");
            String senha = body.get("senha");
            Map<String, String> usuario = service.login(cpf, senha);
            if (usuario == null)
                return ResponseEntity.status(401).body(Map.of("erro", "CPF ou senha inválidos."));
            return ResponseEntity.ok(usuario);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("erro", e.getMessage()));
        }
    }
}