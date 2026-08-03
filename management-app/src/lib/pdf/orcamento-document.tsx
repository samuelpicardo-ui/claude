import { Document, Page, View, Text, Image, StyleSheet } from "@react-pdf/renderer";

const BRAND = "#1e5f4e";
const MUTED = "#6b7280";
const BORDER = "#e5e7eb";

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 9,
    fontFamily: "Helvetica",
    color: "#1a1d23",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
    paddingBottom: 16,
    borderBottom: `1.5pt solid ${BRAND}`,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10, maxWidth: 320 },
  logo: { width: 48, height: 48, objectFit: "contain" },
  empresaNome: { fontSize: 13, fontFamily: "Helvetica-Bold", color: BRAND, marginBottom: 2 },
  empresaLinha: { fontSize: 8, color: MUTED, marginBottom: 1 },
  headerRight: { alignItems: "flex-end" },
  orcamentoTitulo: { fontSize: 12, fontFamily: "Helvetica-Bold", marginBottom: 2 },
  orcamentoLinha: { fontSize: 8, color: MUTED },
  section: { marginBottom: 14 },
  sectionTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: MUTED,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  clienteBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 10,
    backgroundColor: "#f6f7f9",
    borderRadius: 4,
  },
  clienteNome: { fontSize: 10, fontFamily: "Helvetica-Bold" },
  table: { borderTop: `0.5pt solid ${BORDER}` },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: "#f6f7f9",
    paddingVertical: 5,
    paddingHorizontal: 6,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderBottom: `0.5pt solid ${BORDER}`,
  },
  thDescricao: { flex: 3, fontFamily: "Helvetica-Bold", fontSize: 8, color: MUTED },
  thUnidade: { flex: 0.7, fontFamily: "Helvetica-Bold", fontSize: 8, color: MUTED, textAlign: "center" },
  thPreco: { flex: 1, fontFamily: "Helvetica-Bold", fontSize: 8, color: MUTED, textAlign: "right" },
  thQtd: { flex: 0.6, fontFamily: "Helvetica-Bold", fontSize: 8, color: MUTED, textAlign: "center" },
  thTotal: { flex: 1, fontFamily: "Helvetica-Bold", fontSize: 8, color: MUTED, textAlign: "right" },
  fotoCell: { width: 30, height: 30, marginRight: 6, objectFit: "cover", borderRadius: 3 },
  descCell: { flex: 3, flexDirection: "row", alignItems: "flex-start" },
  descTextWrap: { flex: 1 },
  descTexto: { fontSize: 9 },
  subItem: { fontSize: 7.5, color: MUTED, marginTop: 1.5 },
  cellUnidade: { flex: 0.7, textAlign: "center", fontSize: 9 },
  cellPreco: { flex: 1, textAlign: "right", fontSize: 9 },
  cellQtd: { flex: 0.6, textAlign: "center", fontSize: 9 },
  cellTotal: { flex: 1, textAlign: "right", fontSize: 9, fontFamily: "Helvetica-Bold" },
  totaisBox: { marginTop: 4, alignItems: "flex-end" },
  totalLinha: { flexDirection: "row", justifyContent: "space-between", width: 200, paddingVertical: 2 },
  totalLabel: { fontSize: 8.5, color: MUTED },
  totalValor: { fontSize: 8.5 },
  totalGeralLinha: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: 200,
    paddingVertical: 4,
    marginTop: 2,
    borderTop: `1pt solid ${BRAND}`,
  },
  totalGeralLabel: { fontSize: 10, fontFamily: "Helvetica-Bold" },
  totalGeralValor: { fontSize: 10, fontFamily: "Helvetica-Bold", color: BRAND },
  infoGrid: { flexDirection: "row", gap: 16 },
  infoBox: { flex: 1 },
  infoLabel: { fontSize: 8, fontFamily: "Helvetica-Bold", color: MUTED, marginBottom: 2 },
  infoValor: { fontSize: 9 },
  assinaturaArea: { marginTop: 40, alignItems: "center" },
  assinaturaLinha: { width: 260, borderTop: `0.75pt solid #1a1d23`, marginBottom: 4 },
  assinaturaLabel: { fontSize: 8, color: MUTED },
});

type ItemPdf = {
  descricao: string;
  subItens: string[];
  unidade: string;
  precoUnitario: number;
  quantidade: number;
  foto?: string | null;
};

export type OrcamentoPdfData = {
  empresa: {
    nome: string;
    cnpj?: string | null;
    endereco?: string | null;
    telefone?: string | null;
    email?: string | null;
    logo?: string | null;
    meiosPagamento?: string | null;
  };
  numero: number;
  data: Date;
  cliente: { nome: string; telefone?: string };
  servicos: ItemPdf[];
  produtos: ItemPdf[];
  garantia?: string | null;
  enderecoInstalacao?: string | null;
};

const fmt = (v: number) =>
  `R$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function ItemsTable({ itens, comFoto }: { itens: ItemPdf[]; comFoto?: boolean }) {
  return (
    <View style={styles.table}>
      <View style={styles.tableHeaderRow}>
        <Text style={styles.thDescricao}>Descrição</Text>
        <Text style={styles.thUnidade}>Un.</Text>
        <Text style={styles.thPreco}>Preço unit.</Text>
        <Text style={styles.thQtd}>Qtd.</Text>
        <Text style={styles.thTotal}>Total</Text>
      </View>
      {itens.map((item, i) => (
        <View key={i} style={styles.tableRow} wrap={false}>
          <View style={styles.descCell}>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- Image aqui é o componente de @react-pdf/renderer, não HTML */}
            {comFoto && item.foto && <Image src={item.foto} style={styles.fotoCell} />}
            <View style={styles.descTextWrap}>
              <Text style={styles.descTexto}>{item.descricao}</Text>
              {item.subItens.map((s, si) => (
                <Text key={si} style={styles.subItem}>
                  • {s}
                </Text>
              ))}
            </View>
          </View>
          <Text style={styles.cellUnidade}>{item.unidade}</Text>
          <Text style={styles.cellPreco}>{fmt(item.precoUnitario)}</Text>
          <Text style={styles.cellQtd}>{item.quantidade}</Text>
          <Text style={styles.cellTotal}>{fmt(item.precoUnitario * item.quantidade)}</Text>
        </View>
      ))}
    </View>
  );
}

export function OrcamentoDocument({ data }: { data: OrcamentoPdfData }) {
  const totalServicos = data.servicos.reduce((s, i) => s + i.precoUnitario * i.quantidade, 0);
  const totalProdutos = data.produtos.reduce((s, i) => s + i.precoUnitario * i.quantidade, 0);
  const totalGeral = totalServicos + totalProdutos;

  return (
    <Document title={`Orçamento ${data.numero} - ${data.empresa.nome}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- Image aqui é o componente de @react-pdf/renderer, não HTML */}
            {data.empresa.logo && <Image src={data.empresa.logo} style={styles.logo} />}
            <View>
              <Text style={styles.empresaNome}>{data.empresa.nome}</Text>
              {data.empresa.cnpj && (
                <Text style={styles.empresaLinha}>CNPJ: {data.empresa.cnpj}</Text>
              )}
              {data.empresa.endereco && (
                <Text style={styles.empresaLinha}>{data.empresa.endereco}</Text>
              )}
              {(data.empresa.telefone || data.empresa.email) && (
                <Text style={styles.empresaLinha}>
                  {[data.empresa.telefone, data.empresa.email].filter(Boolean).join(" · ")}
                </Text>
              )}
            </View>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.orcamentoTitulo}>Orçamento #{data.numero}</Text>
            <Text style={styles.orcamentoLinha}>
              {data.data.toLocaleDateString("pt-BR")}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cliente</Text>
          <View style={styles.clienteBox}>
            <Text style={styles.clienteNome}>{data.cliente.nome}</Text>
            {data.cliente.telefone && <Text style={styles.infoValor}>{data.cliente.telefone}</Text>}
          </View>
        </View>

        {data.servicos.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Serviços</Text>
            <ItemsTable itens={data.servicos} />
          </View>
        )}

        {data.produtos.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Produtos</Text>
            <ItemsTable itens={data.produtos} comFoto />
          </View>
        )}

        <View style={styles.totaisBox}>
          {data.servicos.length > 0 && (
            <View style={styles.totalLinha}>
              <Text style={styles.totalLabel}>Total serviços</Text>
              <Text style={styles.totalValor}>{fmt(totalServicos)}</Text>
            </View>
          )}
          {data.produtos.length > 0 && (
            <View style={styles.totalLinha}>
              <Text style={styles.totalLabel}>Total produtos</Text>
              <Text style={styles.totalValor}>{fmt(totalProdutos)}</Text>
            </View>
          )}
          <View style={styles.totalGeralLinha}>
            <Text style={styles.totalGeralLabel}>Total geral</Text>
            <Text style={styles.totalGeralValor}>{fmt(totalGeral)}</Text>
          </View>
        </View>

        <View style={[styles.section, styles.infoGrid, { marginTop: 16 }]}>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Pagamento</Text>
            <Text style={styles.infoValor}>
              {data.empresa.meiosPagamento || "A combinar"}
            </Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Garantia</Text>
            <Text style={styles.infoValor}>{data.garantia || "—"}</Text>
          </View>
        </View>

        {data.enderecoInstalacao && (
          <View style={styles.section}>
            <Text style={styles.infoLabel}>Informações adicionais</Text>
            <Text style={styles.infoValor}>
              Endereço de instalação: {data.enderecoInstalacao}
            </Text>
          </View>
        )}

        <View style={styles.assinaturaArea}>
          <View style={styles.assinaturaLinha} />
          <Text style={styles.assinaturaLabel}>Assinatura</Text>
        </View>
      </Page>
    </Document>
  );
}
