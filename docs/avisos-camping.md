# Avisos operacionais de camping

Painel: usa o mesmo acompanhamento de pedidos visíveis do painel administrativo, sem consulta adicional. Somente camping pago e ativo, sem cortesia, teste, cancelamento, reembolso ou pedido oculto. Mostra entradas de hoje e futuras, pessoas (não a quantidade=1 do ingresso), tipo, diárias e status de chegada. Reservas antigas sem tipo continuam "Não informado". Não altera preços, vendas, validação, relatórios ou meios de cobrança.

WhatsApp: desativado por padrão, envio direto pela API oficial da Meta, sem Respond.io ou serviço intermediário. Aprovar na conta WhatsApp Business um modelo de utilidade de nome `aviso_reserva_camping`, idioma pt_BR, somente corpo:

> Parque Mundo Novo: nova reserva de camping confirmada. Entrada: {{1}}. Pessoas: {{2}}. Tipo: {{3}}. Diárias: {{4}}. Consulte o painel do parque.

Confirmar os dois contatos operacionais consentidos e um número remetente autorizado na Cloud API, sem migrar/desconectar o número atual. Configurações somente no servidor:
- `CAMPING_WHATSAPP_DESTINATARIOS`: dois números autorizados em E.164 separados por vírgula.
- `CAMPING_WHATSAPP_PHONE_ID`: ID do número remetente na Meta (não o número em si).
- `CAMPING_WHATSAPP_API_VERSION`: versão da Graph API suportada na conta, formato vNN.N.
- `CAMPING_WHATSAPP_TOKEN`: credencial da Meta com permissão de envio. Nunca enviar ao navegador ou chat.
- `CAMPING_WHATSAPP_ATIVO=true`: só depois de confirmar modelo aprovado e destinatários.

A Meta pode tarifar mensagens de modelo. Não ativar ou alterar conta/rota do WhatsApp existente sem verificar as condições.

Somente o vencedor da transação de confirmação de compra nova tenta o envio, após o fluxo de ingresso existente. Não dispara retroativamente e não dispara em nova consulta de pedido já pago. As duas tentativas são independentes; resultado aceito/falhou/incerto fica registrado no pedido, sem dados do comprador ou destinatários no resultado. Aceito pela API não garante entrega. Não há retentativa automática de um envio incerto (evita mensagens duplicadas). Se o provedor falhar ou a execução parar, o aviso no painel permanece independente. Confirmações manuais fora do fluxo de finalização não disparam WhatsApp. A configuração e a entrega real precisam ser validadas antes de afirmar que o canal está funcionando.
