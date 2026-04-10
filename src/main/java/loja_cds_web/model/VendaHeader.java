package loja_cds_web.model;

import java.math.BigDecimal;
import java.util.List;
import java.util.ArrayList;

public class VendaHeader {
    private int id;
    private String dataHora;
    private Integer idCliente;
    private int idFuncionario;
    private BigDecimal total;
    private int qntItens;
    private List<VendaItem> itens = new ArrayList<>();

    public VendaHeader() {}

    public int getId()                          { return id; }
    public void setId(int id)                   { this.id = id; }
    public String getDataHora()                 { return dataHora; }
    public void setDataHora(String d)           { this.dataHora = d; }
    public Integer getIdCliente()               { return idCliente; }
    public void setIdCliente(Integer c)         { this.idCliente = c; }
    public int getIdFuncionario()               { return idFuncionario; }
    public void setIdFuncionario(int f)         { this.idFuncionario = f; }
    public BigDecimal getTotal()                { return total; }
    public void setTotal(BigDecimal t)          { this.total = t; }
    public int getQntItens()                    { return qntItens; }
    public void setQntItens(int q)              { this.qntItens = q; }
    public List<VendaItem> getItens()           { return itens; }
    public void setItens(List<VendaItem> i)     { this.itens = i; }
}