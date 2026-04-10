package loja_cds_web.model;

public class Funcionario {
    private int id;
    private String nome;
    private String cpf;
    private String cargo;
    private double salario;
    private String senha;

    public Funcionario() {}

    public int getId()                   { return id; }
    public void setId(int id)            { this.id = id; }
    public String getNome()              { return nome; }
    public void setNome(String n)        { this.nome = n; }
    public String getCpf()               { return cpf; }
    public void setCpf(String c)         { this.cpf = c; }
    public String getCargo()             { return cargo; }
    public void setCargo(String c)       { this.cargo = c; }
    public double getSalario()           { return salario; }
    public void setSalario(double s)     { this.salario = s; }
    public String getSenha()             { return senha; }
    public void setSenha(String s)       { this.senha = s; }
}