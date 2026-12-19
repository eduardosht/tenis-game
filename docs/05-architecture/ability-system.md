# Contrato de habilidades — RECOMMENDED

```ts
interface AbilityDefinition { id:string; staminaCostPercent:number; cooldownMs:number; canActivate(ctx:AbilityContext):boolean; activate(ctx:AbilityContext):void; onHit?(ctx:AbilityContext):void; onTick?(ctx:AbilityContext):void; deactivate?(ctx:AbilityContext):void; }
```

AbilityContext é contrato a implementar, não código compilável. Validação atômica: fase, equipamento, stamina suficiente, cooldown e condições específicas; debitar o percentual da stamina máxima e iniciar a recarga somente após aceitação. A cobrança de Flash Dash ocorre quando a devolução pendente é executada. Efeitos possuem dono, alvo, ciclo de vida e limpeza idempotente. Curve aplica força lateral; Poison Shot transfere lentidão na devolução; Recovery cobra stamina e restaura 30% da máxima; Flash Dash teletransporta e devolve em linha reta; Time Slow altera relógios. Combinação livre, ordem determinística e limite absoluto de velocidade. Valores finais estão em `packages/game-config/src/training.ts`. O servidor online valida e cobra; o estado privado de stamina só é enviado ao próprio jogador.
