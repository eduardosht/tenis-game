# Contratos multiplayer — RECOMMENDED

Mensagens versionadas, validadas em runtime; identidade derivada da sessão, nunca do payload.

```ts
type Input = {seq:number; tick:number; action: "move"|"chargeStart"|"chargeRelease"|"smash"|"jump"|"dive"|"ability"; direction?: {x:number;z:number}; aim?:{x:number;z:number}; slot?:0|1|2; sprint?:boolean};
type Snapshot = {tick:number; phase:string; ball:{position:number[];velocity:number[]}; players:{id:string;position:number[];animation:string}[]; score:{points:number[];games:number[];sets:number[]}; effects:string[]};
type PrivateState = {ackSeq:number; stamina:number; energy:number; cooldownMs:number[]};
```

| Mensagem | Direção | Validação |
|---|---|---|
| createRoom | cliente → servidor | sessão única, formato válido |
| joinRoom | cliente → servidor | convite válido, vaga disponível |
| selectLoadout | cliente → servidor | lobby, três poderes distintos |
| ready/start | cliente → servidor | ambos prontos, start só anfitrião |
| input | cliente → servidor | sequência, tick limitado, fase, valores finitos, recursos |
| snapshot/patch | servidor → cliente | versão, tick crescente, base conhecida |
| privateState | servidor → dono | nunca enviar ao rival |
| reconnect | cliente → servidor | credencial exclusiva e prazo |
| rematch/abandon | cliente → servidor | fase válida, consentimento bilateral para revanche |

Predição local de movimento, confirmação de sequência e replay de comandos pendentes; interpolação do rival e bola. Compensação de rebatidas por histórico limitado de poses e bola, nunca confiar em timestamp arbitrário; limite TBD. Rejeitar mensagens duplicadas, fora de ordem ou inválidas; limitar frequência. Snapshot completo após reconexão ou perda de base. WSS (WebSocket Secure).
