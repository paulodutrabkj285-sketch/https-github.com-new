# Piloto de medição do checkout

O piloto conta sinais por tentativa na mesma aba, sem enviar dados do comprador, código do pedido ou URL com parâmetros nos novos eventos do Google Analytics. Várias etapas podem ocorrer na mesma tentativa. Ausência de confirmação na tela não significa ausência de liquidação no banco. Validação de pagamento e portaria permanecem como antes.

Chaves: pmn_checkout_aberto, pmn_escolheu_pix, pmn_escolheu_cartao, pmn_pix_exibido, pmn_pix_copiado, pmn_pix_prazo_encerrado, pmn_pix_erro, pmn_cartao_enviado, pmn_cartao_recusado, pmn_cartao_indisponivel, pmn_cartao_erro e pmn_pagamento_confirmado. A abertura pode exibir Pix automaticamente: não conte a exibição como escolha deliberada. Compare eventos na mesma faixa de datas com a conciliação financeira. Medição só no host em produção, até 25/12/2026 às 18h30 de Brasília.

As URLs novas usam campos permitidos; URLs legadas são redirecionadas sem os parâmetros pessoais e o checkout recupera os dados do pedido já salvo. Referrer-Policy: no-referrer no checkout. Os testes usam dados sintéticos e um coletor local, sem Analytics ou banco reais. A propriedade GA4 é a já usada pelo site.
