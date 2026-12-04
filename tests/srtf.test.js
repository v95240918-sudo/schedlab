
import assert from "node:assert/strict";
import { simulateSRTF } from "../js/algorithms/srtf.js";
import { calculateMetrics } from "../js/services/metrics.js";

const processes = [
    { id: "T1", arrivalTime: 5, burstTime: 10, priority: 4 },
    { id: "T2", arrivalTime: 15, burstTime: 30, priority: 2 },
    { id: "T3", arrivalTime: 10, burstTime: 20, priority: 1 },
    { id: "T4", arrivalTime: 0, burstTime: 40, priority: 3 }
];

const result = simulateSRTF(processes);

// Verifica os tempos de conclusão
const completionTimes = {};

result.processes.forEach(process => {
    completionTimes[process.id] = process.completionTime;
});

assert.deepEqual(completionTimes, {
    T1: 15,
    T2: 65,
    T3: 35,
    T4: 100
});

// Verifica a sequência de execução
const sequence = result.segments
    .filter(segment => segment.type === "execution")
    .map(segment => segment.processId);

assert.deepEqual(sequence, [
    "T4",
    "T1",
    "T3",
    "T2",
    "T4"
]);

// Verifica se todos os processos terminaram
result.processes.forEach(process => {
    assert.equal(process.completionTime !== null, true);
});

console.log("Todos os testes do SRTF passaram!");
console.log("Tempos de conclusão:", completionTimes);
console.log("Sequência de execução:", sequence);

const metrics = calculateMetrics(result.processes);

assert.equal(metrics.averageTurnaroundTime, 46.25);
assert.equal(metrics.averageWaitingTime, 21.25);

console.log("Métricas calculadas:");
console.log("Tempo médio de vida:", metrics.averageTurnaroundTime);
console.log("Tempo médio de espera:", metrics.averageWaitingTime);