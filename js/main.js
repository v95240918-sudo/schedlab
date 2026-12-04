
import { simulateSRTF } from "./algorithms/srtf.js";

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
// ELEMENTOS DA INTERFACE
// ======================================

const runSRTFButton = document.getElementById("run-srtf");

const ganttContainer = document.getElementById("gantt-container");

const resultsContainer = document.getElementById("results-container");

const averageTurnaround = document.getElementById("average-turnaround");

const averageWaiting = document.getElementById("average-waiting");


// ======================================
// EXECUÇÃO DO SRTF
// ======================================

function executeSRTF() {

    // Executa o algoritmo SRTF
    const result = simulateSRTF(processes);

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
}


// ======================================
// EVENTOS DA INTERFACE
// ======================================

if (runSRTFButton) {

    runSRTFButton.addEventListener("click", executeSRTF);

} else {

    console.error("Botão de execução SRTF não encontrado.");

}
