# Sistema de Agendamento

## Teste Técnico – Estagiário Full Stack

### Contexto

Uma clínica de saúde recebe dezenas de contatos por dia pelo WhatsApp perguntando:

- “Tem consulta para tal dia?”
- “Qual o horário disponível?”
- “Dá para marcar comigo?”

Atualmente, esse processo é realizado manualmente.

A proposta deste desafio é desenvolver um mini sistema de agendamento inteligente capaz de facilitar esse processo, permitindo consultar horários disponíveis, criar agendamentos e trabalhar com dados reais de datas, fuso horário e dias úteis.

## Proposta do Desafio

O sistema deve ser uma aplicação web na qual:

- O usuário escolhe uma data;
- O sistema mostra os horários disponíveis;
- O usuário seleciona um horário e cria um agendamento;
- O sistema salva o agendamento e retorna uma confirmação;
- O sistema utiliza uma API pública real de datas e feriados.

## API de Feriados

A API obrigatória para consulta de feriados é:

`https://date.nager.at/api/v3/PublicHolidays/2026/BR`

O sistema deve bloquear agendamentos em:

- Feriados;
- Finais de semana;
- Horários já ocupados.

A consulta da API de feriados deve ser realizada pelo **backend**.

## Arquitetura

O projeto deve ser Full Stack e contemplar:

- Backend com rotas REST;
- Persistência em banco de dados;
- Consumo da API de feriados no backend;
- Frontend web para interação do usuário.

## Fluxo da Aplicação

O fluxo principal do sistema é:

```text
Usuário escolhe uma data
        ↓
Frontend chama o backend
        ↓
Backend consulta a API de feriados
        ↓
Backend valida a data e os horários
        ↓
Backend retorna os horários disponíveis
        ↓
Usuário escolhe um horário
        ↓
Backend salva o agendamento
        ↓
Sistema retorna a confirmação
```

## Endpoints

A aplicação disponibiliza os endpoints mínimos definidos no desafio:

### `GET /available`

Consulta os horários disponíveis para uma determinada data.

Exemplo:

```http
GET /available?date=2026-02-10
```

### `POST /appointments`

Cria um novo agendamento.

### `GET /appointments`

Retorna os agendamentos registrados.

## Regras de Negócio

O sistema deve respeitar as seguintes regras:

- Horário de funcionamento: **08:00 às 18:00**;
- Cada consulta possui duração de **1 hora**;
- Não é permitido realizar agendamentos em feriados;
- Não é permitido realizar agendamentos em finais de semana;
- Não é permitido realizar agendamentos em horários já ocupados.

## Objetivo da Implementação

A solução foi desenvolvida mantendo o escopo do desafio simples e diretamente alinhado às necessidades apresentadas, priorizando:

- Código legível e organizado;
- Separação clara das responsabilidades;
- Validação das regras de negócio no backend;
- Persistência dos agendamentos;
- Integração com a API pública de feriados;
- Interface web para interação com o usuário.

# Sistema de Agendamento

## Tecnologias
Node.js  
Express  
SQLite  
HTML/CSS/JavaScript

## Como executar

```bash
cd backend
npm install
npm start
```

## Testes

```bash
npm test
```
