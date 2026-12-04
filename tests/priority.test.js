
import { simulatePriority } from "../js/algorithms/priority.js";
import { calculateMetrics } from "../js/services/metrics.js";

const processes = [
    { id: "T1", arrivalTime: 5, burstTime: 10, priority: 4 },
    { id: "T2", arrivalTime: 15, burstTime: 30, priority: 2 },
    { id: "T3", arrivalTime: 10, burstTime: 20, priority: 1 },
    { id: "T4", arrivalTime: 0, burstTime: 40, priority: 3 }
];

const result = simulatePriority(processes);
const metrics = calculateMetrics(result.processes);

console.log("=== TESTE PRIORIDADE PREEMPTIVO ===");

console.log("\nSequência de execução:");

console.log(
    result.segments
        .map(segment => `${segment.processId} (${segment.startTime}-${segment.endTime})`)
        .join(" → ")
);

console.log("\nTempos de conclusão:");

metrics.processes.forEach(process => {
    console.log(`${process.id}: ${process.completionTime}`);
});

console.log("\nTempo médio de vida:", metrics.averageTurnaroundTime);
console.log("Tempo médio de espera:", metrics.averageWaitingTime);
