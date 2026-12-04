
export function calculateMetrics(processes) {
    const results = processes.map(process => {

        const turnaroundTime =
            process.completionTime - process.arrivalTime;

        const waitingTime =
            turnaroundTime - process.burstTime;

        return {
            ...process,
            turnaroundTime,
            waitingTime
        };
    });

    const totalTurnaround = results.reduce(
        (total, process) => total + process.turnaroundTime,
        0
    );

    const totalWaiting = results.reduce(
        (total, process) => total + process.waitingTime,
        0
    );

    return {
        processes: results,
        averageTurnaroundTime: totalTurnaround / results.length,
        averageWaitingTime: totalWaiting / results.length
    };
}
