import { createFileRoute } from "@tanstack/react-router";
import LegalPage, { LegalSection } from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos de uso — Studdy" },
      {
        name: "description",
        content: "As regras para usar o Studdy, os planos e a cobrança das assinaturas, e o direito de cancelamento.",
      },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage title="Termos de uso">
      <p>
        Estes termos são o contrato entre você e {LEGAL.company} ({LEGAL.cnpj}) para o uso do {LEGAL.product}. Ao
        criar uma conta ou usar a plataforma, você concorda com eles. Se não concordar, não use o serviço.
      </p>

      <LegalSection id="servico" title="1. O que é o serviço">
        <p>
          O {LEGAL.product} é um tutor de estudos com inteligência artificial: você descreve uma dúvida, uma tarefa ou
          um assunto, e o tutor escreve a explicação passo a passo em um quadro, conversa com você no chat e pode
          responder por voz.
        </p>
        <p>
          O tutor é uma ferramenta de apoio ao estudo. As respostas são geradas por modelos de IA e podem conter
          erros, omissões ou interpretações diferentes das do seu professor. Confira sempre o resultado e use o
          material didático oficial como referência.
        </p>
      </LegalSection>

      <LegalSection id="conta" title="2. Sua conta">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Você precisa de uma conta com e-mail válido para salvar as lições.</li>
          <li>Mantenha a senha em sigilo e avise imediatamente se suspeitar de acesso indevido.</li>
          <li>Os dados de cadastro devem ser verdadeiros e a conta é pessoal e intransferível.</li>
          <li>Menores de 18 anos devem usar a plataforma com acompanhamento de um responsável.</li>
        </ul>
      </LegalSection>

      <LegalSection id="uso" title="3. Uso aceitável">
        <p>Você concorda em não:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            usar o {LEGAL.product} para colar em provas, trabalhos avaliados ou qualquer situação em que o uso de IA
            não seja permitido;
          </li>
          <li>enviar conteúdo ilegal, ofensivo, que viole direitos de terceiros ou que contenha dados sensíveis;</li>
          <li>tentar burlar limites de uso, copiar o serviço, fazer engenharia reversa ou automatizar acessos;</li>
          <li>revender, redistribuir ou disponibilizar o serviço a terceiros sem autorização.</li>
        </ul>
        <p>
          Podemos suspender ou encerrar contas que violem estas regras, com aviso quando possível. A integridade
          acadêmica é parte do serviço: o objetivo é você entender, não apenas entregar.
        </p>
      </LegalSection>

      <LegalSection id="conteudo" title="4. Seu conteúdo">
        <p>
          O conteúdo que você envia continua sendo seu. Você nos concede uma licença limitada para armazenar,
          processar e exibir esse conteúdo apenas para operar e melhorar o serviço, pelo tempo em que ele estiver na
          sua conta. Você é responsável por ter o direito de enviar os arquivos e textos que anexa.
        </p>
      </LegalSection>

      <LegalSection id="planos" title="5. Planos, pagamento e renovação">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>O plano gratuito tem limite mensal de lições, informado na página de planos.</li>
          <li>
            Os planos pagos são cobrados antecipadamente, por mês ou por ano, no cartão de crédito, por meio do nosso
            provedor de pagamentos.
          </li>
          <li>
            A assinatura é renovada automaticamente no fim de cada período, pelo mesmo valor e periodicidade, até que
            você cancele. O valor anual é cobrado uma vez por ano.
          </li>
          <li>Se o pagamento falhar, tentamos novamente e avisamos por e-mail. Sem regularização, o acesso ao plano pago pode ser suspenso.</li>
          <li>Os preços podem mudar; avisamos com pelo menos 30 dias de antecedência e você pode cancelar antes de a mudança valer.</li>
        </ul>
      </LegalSection>

      <LegalSection id="cancelamento" title="6. Cancelamento e reembolso">
        <p>
          Você pode cancelar quando quiser, direto na sua conta, sem multa. O acesso ao plano pago continua até o fim
          do período já pago e não há nova cobrança.
        </p>
        <p>
          Nas compras feitas fora do estabelecimento comercial, o Código de Defesa do Consumidor (art. 49) garante o
          direito de arrependimento em até 7 dias corridos após a contratação. Nesse prazo, você pode pedir o reembolso
          integral pelo e-mail {LEGAL.email}, e o valor é devolvido pelo mesmo meio de pagamento. Depois desse prazo,
          não fazemos reembolso proporcional de períodos já iniciados, salvo obrigação legal.
        </p>
      </LegalSection>

      <LegalSection id="propriedade" title="7. Propriedade intelectual">
        <p>
          O nome {LEGAL.product}, a marca, o código, o design e os textos da plataforma pertencem a {LEGAL.company}. A
          sua assinatura dá direito de uso pessoal do serviço, não a cópia, modificação ou exploração comercial dele.
        </p>
      </LegalSection>

      <LegalSection id="responsabilidade" title="8. Limitação de responsabilidade">
        <p>
          O serviço é fornecido "como está". Fazemos o possível para mantê-lo disponível e correto, mas não garantimos
          que ele funcione sem interrupções nem que as respostas de IA estejam sempre certas. Não respondemos por notas,
          resultados de provas ou decisões tomadas com base nas explicações.
        </p>
        <p>
          Nada aqui afasta os direitos que o Código de Defesa do Consumidor garante a você.
        </p>
      </LegalSection>

      <LegalSection id="encerramento" title="9. Suspensão e encerramento">
        <p>
          Você pode encerrar sua conta quando quiser. Podemos suspender ou encerrar o acesso em caso de violação
          destes termos, uso fraudulento ou determinação legal. Se a plataforma for descontinuada, avisamos com
          antecedência e devolvemos o valor proporcional do período pago não utilizado.
        </p>
      </LegalSection>

      <LegalSection id="alteracoes" title="10. Mudanças nestes termos">
        <p>
          Podemos atualizar estes termos. Mudanças relevantes são avisadas com antecedência razoável por e-mail ou
          dentro da plataforma. Continuar usando o serviço depois da entrada em vigor significa concordar com a nova
          versão.
        </p>
      </LegalSection>

      <LegalSection id="lei" title="11. Lei aplicável e foro">
        <p>
          Estes termos seguem as leis brasileiras, em especial o Código de Defesa do Consumidor e o Marco Civil da
          Internet. Fica eleito o foro do seu domicílio para resolver qualquer controvérsia, quando você for
          consumidor.
        </p>
      </LegalSection>

      <LegalSection id="contato" title="12. Contato">
        <p>
          {LEGAL.company} — CNPJ {LEGAL.cnpj} — {LEGAL.address}. E-mail: {LEGAL.email}.
        </p>
      </LegalSection>
    </LegalPage>
  );
}