# Piloto de medição do checkout
Não muda o pagamento. Não mede motivo declarado nem cobre todos os pagamentos
assíncronos: o evento final exige confirmação do site e retorno à página de
sucesso na mesma aba. O financeiro continua sendo a referência de vendas.

Comparar etapas pelo número de identificadores anônimos por etapa. Não exigir
um clique em Pix antes de copiar: o Pix é exibido automaticamente. Não somar
as trilhas como se fossem mutuamente exclusivas: o visitante pode alternar.

**Antes de ativar:** revisar a coleta automática já existente no GA e Meta:
as rotas de checkout atuais ainda usam parâmetros com dados do comprador.
Isso é separado dos eventos novos, que não enviam URL, referrer, ID do pedido,
campos de formulário, nem dados ou mensagens do banco. Não ligar o piloto
até concluir a revisão de privacidade do checkout e validar em amostra sintética.

Ativação futura em produção: usar a propriedade confirmada do parque, criar a
chave de Measurement Protocol diretamente no Analytics e configurá-la no
ambiente seguro da hospedagem. Configurar CHECKOUT_METRICAS_GA_ID,
CHECKOUT_METRICAS_GA_SECRET e CHECKOUT_METRICAS_ATE em ISO 8601 para sete dias
após a ativação. Não em chat, código, logs ou preview. Validar com dados
sintéticos e conferir os eventos pmn_ antes de interpretar o relatório.
