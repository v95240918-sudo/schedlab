
import { simulateSRTF } from "./algorithms/srtf.js";
import { simulatePriority } from "./algorithms/priority.js";
import { simulateRoundRobin } from "./algorithms/roundRobin.js";

import { calculateMetrics } from "./services/metrics.js";

import { renderGanttChart } from "./components/ganttChart.js";
import { renderResultsTable } from "./components/resultsTable.js";


// ======================================
// DADOS INICIAIS DOS PROCESSOS
// ======================================

let processes = [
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

let nextProcessNumber = 5;
let editingProcessId = null;


// ======================================
// CONFIGURAÇÕES ROUND ROBIN
// ======================================

let quantum = 15;
let contextSwitch = 4;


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


// Elementos de gerenciamento

const processForm = document.getElementById("process-form");
const processArrivalInput = document.getElementById("process-arrival");
const processBurstInput = document.getElementById("process-burst");
const processPriorityInput = document.getElementById("process-priority");

const processListBody = document.getElementById("process-list-body");
const processCount = document.getElementById("process-count");

const processFormTitle = document.getElementById("process-form-title");
const processSubmitButton = document.getElementById("process-submit");
const processCancelButton = document.getElementById("process-cancel");
const processFormMessage = document.getElementById("process-form-message");


// Configurações Round Robin

const quantumInput = document.getElementById("quantum-input");
const contextSwitchInput = document.getElementById("context-switch-input");

const dashboardProcessCount = document.getElementById(
    "dashboard-process-count"
);

const dashboardQuantum = document.getElementById(
    "dashboard-quantum"
);

const dashboardContextSwitch = document.getElementById(
    "dashboard-context-switch"
);


// ======================================
// UTILITÁRIOS
// ======================================

function getNextProcessId() {
    const id = `T${nextProcessNumber}`;
    nextProcessNumber++;

    return id;
}


function showFormMessage(message, type = "success") {
    processFormMessage.textContent = message;
    processFormMessage.className = `form-message ${type}`;
}


function resetProcessForm() {
    editingProcessId = null;

    processForm.reset();

    processArrivalInput.value = 0;
    processBurstInput.value = 10;
    processPriorityInput.value = 1;

    processFormTitle.textContent = "Novo processo";
    processSubmitButton.textContent = "Adicionar processo";

    processCancelButton.hidden = true;

    showFormMessage("");
}


// ======================================
// ATUALIZAÇÃO DOS INDICADORES
// ======================================

function updateDashboard() {
    processCount.textContent =
        `${String(processes.length).padStart(2, "0")} PROCESSOS`;

    dashboardProcessCount.textContent =
        String(processes.length).padStart(2, "0");

    dashboardQuantum.textContent = quantum;

    dashboardContextSwitch.textContent =
        String(contextSwitch).padStart(2, "0");
}


// ======================================
// RENDERIZAÇÃO DA TABELA DE PROCESSOS
// ======================================

function renderProcessList() {
    processListBody.innerHTML = "";

    processes.forEach(process => {
        const row = document.createElement("tr");

        const processCell = document.createElement("td");
        const processName = document.createElement("span");

        processName.className = "process-name";
        processName.textContent = process.id;

        processCell.appendChild(processName);


        const arrivalCell = document.createElement("td");
        arrivalCell.textContent = `${process.arrivalTime} u.t.`;


        const burstCell = document.createElement("td");
        burstCell.textContent = `${process.burstTime} u.t.`;


        const priorityCell = document.createElement("td");
        const priorityBadge = document.createElement("span");

        priorityBadge.className = "priority";

        if (process.priority >= 4) {
            priorityBadge.classList.add("high");
        } else if (process.priority >= 2) {
            priorityBadge.classList.add("medium");
        } else {
            priorityBadge.classList.add("low");
        }

        priorityBadge.textContent = process.priority;
        priorityCell.appendChild(priorityBadge);


        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "secondary-button";
        editButton.textContent = "Editar";
        editButton.dataset.action = "edit";
        editButton.dataset.id = process.id;


        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "secondary-button";
        deleteButton.textContent = "Excluir";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = process.id;

        const actionsContainer = document.createElement("div");
        actionsContainer.className = "process-actions";

        actionsContainer.appendChild(editButton);
        actionsContainer.appendChild(deleteButton);

        actionsCell.appendChild(actionsContainer);


        row.appendChild(processCell);
        row.appendChild(arrivalCell);
        row.appendChild(burstCell);
        row.appendChild(priorityCell);
        row.appendChild(actionsCell);

        processListBody.appendChild(row);
    });

    updateDashboard();
}


// ======================================
// CADASTRAR E EDITAR PROCESSOS
// ======================================

processForm.addEventListener("submit", event => {
    event.preventDefault();

    const arrivalTime = Number(processArrivalInput.value);
    const burstTime = Number(processBurstInput.value);
    const priority = Number(processPriorityInput.value);

    if (
        !Number.isInteger(arrivalTime) ||
        arrivalTime < 0
    ) {
        showFormMessage(
            "O tempo de chegada deve ser um inteiro maior ou igual a zero.",
            "error"
        );
        return;
    }

    if (
        !Number.isInteger(burstTime) ||
        burstTime <= 0
    ) {
        showFormMessage(
            "O tempo de execução deve ser um inteiro maior que zero.",
            "error"
        );
        return;
    }

    if (
        !Number.isInteger(priority) ||
        priority < 1
    ) {
        showFormMessage(
            "A prioridade deve ser um inteiro maior ou igual a 1.",
            "error"
        );
        return;
    }


    // EDIÇÃO

    if (editingProcessId !== null) {
        const process = processes.find(
            item => item.id === editingProcessId
        );

        if (!process) {
            showFormMessage("Processo não encontrado.", "error");
            return;
        }

        process.arrivalTime = arrivalTime;
        process.burstTime = burstTime;
        process.priority = priority;

        const editedId = process.id;

        resetProcessForm();
        renderProcessList();

        showFormMessage(
            `Processo ${editedId} atualizado com sucesso.`
        );

        return;
    }


    // CADASTRO

    const newProcess = {
        id: getNextProcessId(),
        arrivalTime,
        burstTime,
        priority
    };

    processes.push(newProcess);

    renderProcessList();
    resetProcessForm();

    showFormMessage(
        `Processo ${newProcess.id} cadastrado com sucesso.`
    );
});


// ======================================
// EVENTOS DE EDIÇÃO E EXCLUSÃO
// ======================================

processListBody.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const processId = button.dataset.id;

    const process = processes.find(
        item => item.id === processId
    );

    if (!process) {
        return;
    }


    // EDITAR

    if (button.dataset.action === "edit") {
        editingProcessId = process.id;

        processArrivalInput.value = process.arrivalTime;
        processBurstInput.value = process.burstTime;
        processPriorityInput.value = process.priority;

        processFormTitle.textContent =
            `Editando processo ${process.id}`;

        processSubmitButton.textContent = "Salvar alterações";

        processCancelButton.hidden = false;

        showFormMessage(
            `Editando ${process.id}. Altere os campos e salve.`
        );

        processForm.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }


    // EXCLUIR

    if (button.dataset.action === "delete") {
        if (processes.length === 1) {
            showFormMessage(
                "É necessário manter pelo menos um processo cadastrado.",
                "error"
            );
            return;
        }

        const confirmed = confirm(
            `Deseja realmente excluir o processo ${process.id}?`
        );

        if (!confirmed) {
            return;
        }

        processes = processes.filter(
            item => item.id !== processId
        );

        if (editingProcessId === processId) {
            resetProcessForm();
        }

        renderProcessList();

        showFormMessage(
            `Processo ${processId} excluído com sucesso.`
        );
    }
});


// ======================================
// CANCELAR EDIÇÃO
// ======================================

processCancelButton.addEventListener("click", () => {
    resetProcessForm();
});


// ======================================
// CONFIGURAÇÕES ROUND ROBIN
// ======================================

function updateRoundRobinSettings() {
    const newQuantum = Number(quantumInput.value);
    const newContextSwitch = Number(contextSwitchInput.value);

    if (
        !Number.isInteger(newQuantum) ||
        newQuantum <= 0
    ) {
        return false;
    }

    if (
        !Number.isInteger(newContextSwitch) ||
        newContextSwitch < 0
    ) {
        return false;
    }

    quantum = newQuantum;
    contextSwitch = newContextSwitch;

    updateDashboard();

    return true;
}


quantumInput.addEventListener("change", () => {
    if (!updateRoundRobinSettings()) {
        quantumInput.value = quantum;

        alert("O Quantum deve ser um número inteiro maior que zero.");
    }
});


contextSwitchInput.addEventListener("change", () => {
    if (!updateRoundRobinSettings()) {
        contextSwitchInput.value = contextSwitch;

        alert(
            "A troca de contexto deve ser um número inteiro maior ou igual a zero."
        );
    }
});


// ======================================
// EXECUÇÃO GERAL DA SIMULAÇÃO
// ======================================

function executeSimulation(algorithm, description) {

    if (processes.length === 0) {
        alert("Cadastre pelo menos um processo antes da simulação.");
        return;
    }

    try {
        const result = algorithm(processes);

        const metrics = calculateMetrics(result.processes);

        renderGanttChart(
            result.segments,
            ganttContainer
        );

        renderResultsTable(
            metrics,
            resultsContainer
        );

        averageTurnaround.textContent =
            metrics.averageTurnaroundTime.toFixed(2) + " u.t.";

        averageWaiting.textContent =
            metrics.averageWaitingTime.toFixed(2) + " u.t.";

        algorithmDescription.textContent = description;

        algorithmBadge.textContent =
            result.algorithm.toUpperCase();

    } catch (error) {
        console.error("Erro na simulação:", error);

        alert(
            "Ocorreu um erro ao executar a simulação. Verifique os dados dos processos."
        );
    }
}


// ======================================
// EXECUTAR SRTF
// ======================================

runSRTFButton.addEventListener("click", () => {

    executeSimulation(
        simulateSRTF,
        "Algoritmo: Shortest Remaining Time First (SRTF)."
    );

});


// ======================================
// EXECUTAR PRIORIDADE PREEMPTIVO
// ======================================

runPriorityButton.addEventListener("click", () => {

    executeSimulation(
        simulatePriority,
        "Algoritmo: Escalonamento por Prioridade Preemptivo."
    );

});


// ======================================
// EXECUTAR ROUND ROBIN
// ======================================

runRoundRobinButton.addEventListener("click", () => {

    if (!updateRoundRobinSettings()) {
        alert("Verifique os valores de Quantum e troca de contexto.");
        return;
    }

    executeSimulation(
        () => simulateRoundRobin(
            processes,
            quantum,
            contextSwitch
        ),
        `Algoritmo: Round Robin (Quantum: ${quantum} u.t. | Troca de contexto: ${contextSwitch} u.t.).`
    );

});


// ======================================
// INICIALIZAÇÃO
// ======================================

renderProcessList();
