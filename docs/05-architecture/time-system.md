# Sistema temporal — RECOMMENDED

Relógio real monotônico para rede, prazo de reconexão e máximo de 5 s. Durante Time Slow: mundo e rival 0,2; usuário 1; recursos de ambos 0,2. Não reduzir tick do servidor. Rapier possui passo global: investigar aplicação de velocidades, forças e cinemática por entidade sem dupla integração. Validar colisões cruzadas e restauração sem teletransporte. Se inviável, registrar bloqueio e solicitar decisão, não trocar engine.

Aceite específico: em 5 s reais de efeito ininterrupto cooldown progride 1 s; segundo Time Slow rejeitado sem consumo; a regeneração de stamina segue a escala temporal atual e rebatidas não concedem stamina; rebatida do usuário encerra efeito; fim do ponto limpa efeitos. Ordem de eventos de contato e encerramento deve ser testada e documentada.
