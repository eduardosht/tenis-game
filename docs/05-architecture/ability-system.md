# Contrato de habilidades — RECOMMENDED

```ts
interface AbilityDefinition { id:string; energyCost:number; cooldownMs:number; canActivate(ctx:AbilityContext):boolean; activate(ctx:AbilityContext):void; onHit?(ctx:AbilityContext):void; onTick?(ctx:AbilityContext):void; deactivate?(ctx:AbilityContext):void; }
```

AbilityContext é contrato a implementar, não código compilável. Validação atômica: fase, equipado, energia, cooldown, condições específicas; descontar e iniciar recarga somente após aceitação. Efeitos possuem dono, alvo, ciclo de vida e limpeza idempotente. Curve aplica força lateral; Poison Shot transfere lentidão na devolução; Recovery restaura stamina; Flash Dash teletransporta e devolve em linha reta; Time Slow altera relógios. Combinação livre, ordem determinística e limite absoluto de velocidade. Valores individuais TBD. Testar cada habilidade isolada e pares/trios, incluindo falha de golpe e fim de ponto.
