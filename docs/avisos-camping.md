# Painel de camping e avisos no celular

Mostra camping pago e ativo, entradas de hoje e futuras, pessoas, Barraca/Motorhome e diárias. Pedidos ocultos, cortesia, teste, cancelamentos e reembolsos continuam excluídos. Pedidos antigos sem tipo são não informados. PWA própria em /admin/, sem cache de dados, não altera portaria, checkout, cobrança ou WhatsApp existente.

Envio pelo Firebase Cloud Messaging no mesmo projeto, sem WhatsApp ou Respond.io. Cron independente de 5 minutos: camping pago, agência/guia pago ou reserva confirmada a pagar na chegada. Dados mínimos no alerta; identificação da agência fica no painel. Não envia retroativamente, nem para pendentes, ocultos ou reembolsados.

## Ativação (desligado por padrão)
- Auditar regras do Firestore publicadas: `pmn_push_privado` deve ser inacessível aos clientes inclusive via regra abrangente; somente serviço backend pode escrever/ler. Não sobrescrever regras atuais sem revisão.
- Credencial de serviço do Firebase do parque com permissões necessárias para FCM, leitura de reservas/pedidos, autenticação e escrita privada; nunca enviar em chat ou Git. Habilitar FCM Registration API e confirmar VAPID.
- Vercel Production: `PMN_PUSH_SERVICE_ACCOUNT_JSON`, `PMN_PUSH_ADMIN_UIDS` (UIDs autorizados explícitos), `PMN_PUSH_STORAGE_KEY` (32 bytes aleatórios base64), `PMN_PUSH_VAPID_PUBLIC`, `PMN_PUSH_START_AT` (ISO da ativação), `CRON_SECRET` já existente. Somente depois, `PMN_PUSH_ENABLED=true`.
- No iPhone iOS 16.4+, Safari > Compartilhar > Adicionar à Tela de Início > abrir Painel PMN e entrar > Avisos no celular > escolher Celular 1 ou 2 e conceder permissão. Android: instalar pelo navegador. Cada vaga é exclusiva e pode ser desativada/renovada pelo aparelho. Cadastros sem renovação por 90 dias não recebem. Para aparelho perdido, administrador remove cadastro do slot.
- Testar com mensagem fictícia consentida nos dois aparelhos, nunca com pagamento real; aceitação FCM não garante entrega.
- Cron consulta janela sobreposta de 30min desde o corte de ativação e inscrição, usa reivindicação durável por reserva/aparelho para evitar repetição; falha ou interrupção após reivindicação não repete automaticamente. O aviso no painel independe do push. Nenhum envio real ou acesso a dados foi feito nos testes.
