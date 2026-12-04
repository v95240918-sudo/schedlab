
import { simulateSRTF } from "./algorithms/srtf.js";
import { simulatePriority } from "./algorithms/priority.js";
import { simulateRoundRobin } from "./algorithms/roundRobin.js";

import { calculateMetrics } from "./services/metrics.js";

import { renderGanttChart } from "./components/ganttChart.js";

import { renderResultsTable } from "./components/resultsTable.js";


// ======================================
// DADOS DA PRIMEIRA AVALIAÇÃO
// ======================================

const processes = [
    {
        id: "T1",
        arrivalTime: 5,
        burstTime: 10,
        priority: 4
    },
    {
        id: "T2",
        arrivalTime: 15,
        burstTime: 30,
        priority: 2
    },
    {
        id: "T3",
        arrivalTime: 10,
        burstTime: 20,
        priority: 1
    },
    {
        id: "T4",
        arrivalTime: 0,
        burstTime: 40,
        priority: 3
    }
];


// ======================================
// CONFIGURAÇÕES ROUND ROBIN
// ======================================

const quantum = 15;
const contextSwitch = 4;


// ======================================
// ELEMENTOS DA INTERFACE
// ======================================

const runSRTFButton = document.getElementById("run-srtf");

const runPriorityButton = document.getElementById("run-priority");

const runRoundRobinButton = document.getElementById("run-round-robin");

const ganttContainer = document.getElementById("gantt-container");

const resultsContainer = document.getElementById("results-container");

const averageTurnaround = document.getElementById("average-turnaround");

const averageWaiting = document.getElementById("average-waiting");

const algorithmDescription = document.getElementById(
    "result-algorithm-description"
);

const algorithmBadge = document.getElementById(
    "result-algorithm-badge"
);


// ======================================
// EXECUÇÃO GERAL DA SIMULAÇÃO
// ======================================

function executeSimulation(algorithm, description) {

    // Executa o algoritmo selecionado
    const result = algorithm(processes);

    // Calcula as métricas dos processos
    const metrics = calculateMetrics(result.processes);

    // Renderiza o gráfico de Gantt
    renderGanttChart(
        result.segments,
        ganttContainer
    );

    // Renderiza a tabela de resultados
    renderResultsTable(
        metrics,
        resultsContainer
    );

    // Atualiza o tempo médio de vida
    averageTurnaround.textContent =
        metrics.averageTurnaroundTime.toFixed(2) + " u.t.";

    // Atualiza o tempo médio de espera
    averageWaiting.textContent =
        metrics.averageWaitingTime.toFixed(2) + " u.t.";

    // Atualiza a identificação do algoritmo
    algorithmDescription.textContent = description;

    algorithmBadge.textContent = result.algorithm.toUpperCase();
}


// ======================================
// EVENTOS DA INTERFACE
// ======================================

// Executa SRTF
if (runSRTFButton) {

    runSRTFButton.addEventListener("click", () => {

        executeSimulation(
            simulateSRTF,
            "Algoritmo: Shortest Remaining Time First (SRTF)."
        );

    });

} else {

    console.error("Botão de execução SRTF não encontrado.");

}


// Executa Prioridade Preemptivo
if (runPriorityButton) {

    runPriorityButton.addEventListener("click", () => {

        executeSimulation(
            simulatePriority,
            "Algoritmo: Escalonamento por Prioridade Preemptivo."
        );

    });

} else {

    console.error("Botão de execução Prioridade não encontrado.");

}


// Executa Round Robin
if (runRoundRobinButton) {

    runRoundRobinButton.addEventListener("click", () => {

        executeSimulation(
            () => simulateRoundRobin(
                processes,
                quantum,
                contextSwitch
            ),
            `Algoritmo: Round Robin (Quantum: ${quantum} u.t. | Troca de contexto: ${contextSwitch} u.t.).`
        );

    });

} else {

    console.error("Botão de execução Round Robin não encontrado.");

}
