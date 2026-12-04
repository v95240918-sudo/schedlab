
# SchedLab — Simulador de Escalonamento de CPU

## 1. Sobre o projeto

O SchedLab é uma aplicação web desenvolvida como projeto acadêmico para a disciplina de Sistemas Operacionais.

Seu objetivo é demonstrar e comparar o funcionamento de diferentes algoritmos de escalonamento de processos em uma CPU, apresentando a sequência de execução por meio de gráficos de Gantt e métricas de desempenho.

## 2. Algoritmos implementados

O simulador implementa três algoritmos de escalonamento:

### SRTF — Shortest Remaining Time First
Algoritmo preemptivo que seleciona o processo com o menor tempo restante de execução.

### Prioridade Preemptiva
Seleciona o processo pronto com maior prioridade. Neste simulador, quanto maior o valor numérico, maior a prioridade.

### Round Robin
Algoritmo circular que distribui o tempo de processamento entre os processos por meio de um quantum configurável.

Também permite configurar o tempo de troca de contexto entre processos.

## 3. Funcionalidades

- Cadastro de processos.
- Edição e exclusão de processos.
- Configuração de tempo de chegada, duração e prioridade.
- Configuração do quantum do Round Robin.
- Configuração do tempo de troca de contexto.
- Simulação dos três algoritmos.
- Visualização da execução por meio de gráficos de Gantt.
- Cálculo do tempo médio de vida (turnaround time).
- Cálculo do tempo médio de espera (waiting time).

## 4. Tecnologias utilizadas

- HTML5
- CSS3
- JavaScript
- Git e GitHub

## 5. Estrutura do projeto

```text
schedlab/
├── index.html
├── README.md
├── package.json
├── css/
│   ├── style.css
│   └── components.css
├── js/
│   ├── main.js
│   ├── algorithms/
│   │   ├── srtf.js
│   │   ├── priority.js
│   │   └── roundRobin.js
│   ├── components/
│   │   ├── ganttChart.js
│   │   └── resultsTable.js
│   ├── models/
│   └── services/
└── tests/
```

## 6. Como executar

O projeto pode ser executado localmente utilizando um servidor web.

1. Clone o repositório:

```bash
git clone https://github.com/v95240918-sudo/schedlab.git
```

2. Entre na pasta:

```bash
cd schedlab
```

3. Execute o servidor:

```bash
npx.cmd serve .
```

4. Acesse no navegador:

```text
http://localhost:3000
```

## 7. Métricas utilizadas

**Tempo de vida (Turnaround Time):**

Tempo total entre a chegada do processo e sua conclusão.

```text
Turnaround Time = Tempo de conclusão - Tempo de chegada
```

**Tempo de espera (Waiting Time):**

Tempo total em que o processo permaneceu aguardando na fila de execução.

```text
Waiting Time = Turnaround Time - Tempo de execução
```

## 8. Repositório

GitHub: https://github.com/v95240918-sudo/schedlab

---

Projeto acadêmico desenvolvido para a disciplina de Sistemas Operacionais.
