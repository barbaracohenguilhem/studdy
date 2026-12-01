import { createFileRoute } from "@tanstack/react-router";
import LegalPage, { LegalSection } from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Política de Privacidade — Studdy" },
      {
        name: "description",
        content:
          "Como o Studdy coleta, usa e protege seus dados, e como exercer seus direitos previstos na LGPD.",
      },
    ],
  }),
  component: PrivacyPolicy,
});

function PrivacyPolicy() {
  return (
    <LegalPage title="Política de Privacidade">
      <p>
        Esta política explica como o {LEGAL.product} trata os seus dados pessoais, em conformidade com a Lei Geral
        de Proteção de Dados (Lei nº 13.709/2018, LGPD). Ela vale para o site, para o quadro de lições e para os
        e-mails que enviamos.
      </p>

      <LegalSection id="controlador" title="1. Quem é o controlador">
        <p>
          O controlador dos seus dados é {LEGAL.company}, inscrita no CNPJ {LEGAL.cnpj}, com sede em {LEGAL.address}.
          Para qualquer assunto relacionado a dados pessoais, escreva para {LEGAL.dpo}.
        </p>
      </LegalSection>

      <LegalSection id="dados" title="2. Quais dados coletamos">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong className="font-semibold text-foreground">Dados de cadastro:</strong> nome, e-mail e senha (a senha
            é armazenada de forma criptografada e nunca temos acesso a ela). Se você entrar com Google, recebemos
            nome, e-mail e foto de perfil.
          </li>
          <li>
            <strong className="font-semibold text-foreground">Conteúdo das lições:</strong> as perguntas que você
            escreve, as respostas do tutor, o histórico da conversa e os arquivos que você anexa (PDFs, fotos de
            exercícios, anotações).
          </li>
          <li>
            <strong className="font-semibold text-foreground">Dados de uso:</strong> data e hora de acesso, páginas
            visitadas, tipo de dispositivo e navegador, e eventos de uso do quadro, para entender o que funciona e
            corrigir problemas.
          </li>
          <li>
            <strong className="font-semibold text-foreground">Dados de pagamento:</strong> quando você assina um plano,
            os dados do cartão são processados diretamente pelo nosso provedor de pagamentos. Não armazenamos o número
            do cartão; recebemos apenas o status da assinatura e um identificador do cliente.
          </li>
        </ul>
        <p>
          Não pedimos CPF, dados de saúde ou qualquer dado sensível para usar o {LEGAL.product}. Pedimos que você não
          inclua dados sensíveis de terceiros nas lições.
        </p>
      </LegalSection>

      <LegalSection id="finalidades" title="3. Para que usamos seus dados e com qual base legal">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong className="font-semibold text-foreground">Prestar o serviço:</strong> criar sua conta, gerar as
            lições, salvar seu histórico e entregar as respostas do tutor — execução de contrato (art. 7º, V).
          </li>
          <li>
            <strong className="font-semibold text-foreground">Segurança e prevenção a fraude:</strong> proteger contas,
            limitar abusos e manter a plataforma estável — legítimo interesse (art. 7º, IX).
          </li>
          <li>
            <strong className="font-semibold text-foreground">Melhorar o produto:</strong> analisar uso de forma
            agregada para corrigir erros e priorizar melhorias — legítimo interesse (art. 7º, IX).
          </li>
          <li>
            <strong className="font-semibold text-foreground">Comunicações:</strong> enviar avisos de conta, recibos e
            novidades. E-mails de marketing só são enviados com o seu consentimento (art. 7º, I) e podem ser
            cancelados em um clique.
          </li>
          <li>
            <strong className="font-semibold text-foreground">Obrigações legais:</strong> guardar registros exigidos
            por lei, inclusive fiscais — art. 7º, II.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="ia" title="4. Conteúdo das lições e inteligência artificial">
        <p>
          Para gerar as explicações, o conteúdo que você envia é processado por provedores de modelos de linguagem que
          atuam como operadores, apenas para produzir a resposta daquela lição. Não usamos o seu conteúdo para treinar
          modelos próprios e não vendemos esse conteúdo.
        </p>
        <p>
          Evite escrever nas lições dados pessoais seus ou de outras pessoas que não sejam necessários para o
          exercício. O tutor é uma ferramenta de estudo: as respostas podem conter erros e devem ser conferidas por
          você ou por um professor.
        </p>
      </LegalSection>

      <LegalSection id="compartilhamento" title="5. Com quem compartilhamos">
        <p>
          Compartilhamos dados apenas com fornecedores necessários para o serviço funcionar: hospedagem e banco de
          dados, provedores de modelos de IA, provedor de pagamentos e ferramentas de envio de e-mail e de análise de
          uso. Todos atuam sob contrato e só podem usar os dados para a finalidade combinada.
        </p>
        <p>
          Também podemos compartilhar informações quando houver obrigação legal, ordem judicial ou requisição de
          autoridade competente, sempre no limite do que for exigido.
        </p>
      </LegalSection>

      <LegalSection id="transferencia" title="6. Transferência internacional">
        <p>
          Alguns fornecedores processam dados em servidores fora do Brasil, principalmente nos Estados Unidos. Nesses
          casos, a transferência segue o art. 33 da LGPD e é feita com cláusulas contratuais e salvaguardas de
          segurança adequadas.
        </p>
      </LegalSection>

      <LegalSection id="retencao" title="7. Por quanto tempo guardamos">
        <p>
          Guardamos os dados da sua conta e o histórico das lições enquanto a conta existir. Se você pedir a exclusão,
          apagamos os dados pessoais e o conteúdo das lições, mantendo apenas o que a lei obriga (por exemplo,
          registros fiscais de pagamento, pelo prazo legal). Registros de acesso são guardados por 6 meses, conforme o
          Marco Civil da Internet.
        </p>
      </LegalSection>

      <LegalSection id="direitos" title="8. Seus direitos">
        <p>Você pode, a qualquer momento, pedir para:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>confirmar se tratamos seus dados e acessá-los;</li>
          <li>corrigir dados incompletos, inexatos ou desatualizados;</li>
          <li>anonimizar, bloquear ou eliminar dados desnecessários ou excessivos;</li>
          <li>portar seus dados a outro fornecedor;</li>
          <li>eliminar os dados tratados com base no consentimento;</li>
          <li>saber com quem compartilhamos seus dados;</li>
          <li>revogar o consentimento e se opor a tratamentos baseados em legítimo interesse.</li>
        </ul>
        <p>
          Escreva para {LEGAL.dpo} e respondemos em até 15 dias. Você também pode reclamar à Autoridade Nacional de
          Proteção de Dados (ANPD).
        </p>
      </LegalSection>

      <LegalSection id="cookies" title="9. Cookies e armazenamento local">
        <p>
          Usamos cookies e armazenamento do navegador para manter você conectado, lembrar preferências e medir o uso da
          plataforma de forma agregada. Cookies essenciais não podem ser desativados sem quebrar o login. Você pode
          bloquear ou apagar cookies nas configurações do navegador, mas isso pode encerrar sua sessão.
        </p>
      </LegalSection>

      <LegalSection id="seguranca" title="10. Segurança">
        <p>
          Adotamos medidas técnicas e administrativas para proteger seus dados: conexões criptografadas, senhas
          armazenadas com hash, controle de acesso por conta e monitoramento de abusos. Nenhum sistema é
          completamente imune; se ocorrer um incidente relevante, comunicamos você e a ANPD conforme a lei.
        </p>
      </LegalSection>

      <LegalSection id="menores" title="11. Crianças e adolescentes">
        <p>
          O {LEGAL.product} é feito para estudantes do ensino médio e superior. Menores de 18 anos devem usar a
          plataforma com acompanhamento de um responsável, e menores de 16 precisam do consentimento de pelo menos um
          dos pais ou do responsável legal, nos termos do art. 14 da LGPD. Se identificarmos uma conta de criança sem
          esse consentimento, ela será encerrada.
        </p>
      </LegalSection>

      <LegalSection id="alteracoes" title="12. Alterações desta política">
        <p>
          Podemos atualizar esta política para refletir mudanças no produto ou na lei. Mudanças relevantes são
          avisadas por e-mail ou dentro da plataforma com antecedência razoável. A data no topo indica a última
          atualização.
        </p>
      </LegalSection>
    </LegalPage>
  );
}