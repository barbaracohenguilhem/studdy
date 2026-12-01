export const PLANS = [
  {
    id: "free",
    name: "Grátis",
    tagline: "Para experimentar o quadro e ver se combina com você.",
    monthly: 0,
    yearly: 0,
    features: [
      "3 lições por mês",
      "Quadro com o passo a passo completo",
      "Chat com o tutor em qualquer matéria",
      "Histórico das suas lições",
    ],
    cta: "Começar grátis",
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Para quem estuda toda semana e quer o tutor inteiro.",
    monthly: 39.9,
    yearly: 29.9,
    highlight: true,
    features: [
      "Lições ilimitadas",
      "Tutor por voz em tempo real",
      "Anexe PDFs e fotos do seu material",
      "Gráficos, retas numéricas e diagramas",
      "Modo tarefa de casa e revisão de prova",
      "Cancele quando quiser",
    ],
    cta: "Assinar o Pro",
  },
];

export function formatBRL(value) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}