package loja_cds_web.repository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

@Component
public class Conexao {

    private static String url;
    private static String user;
    private static String pass;

    public Conexao(
        @Value("${spring.datasource.url}")      String u,
        @Value("${spring.datasource.username}") String usr,
        @Value("${spring.datasource.password}") String p
    ) {
        url  = u;
        user = usr;
        pass = p;
    }

    public static Connection getConexao() throws SQLException {
        return DriverManager.getConnection(url, user, pass);
    }
}