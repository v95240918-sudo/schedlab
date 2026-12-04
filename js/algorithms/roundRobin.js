
function addSegment(segments, processId, startTime, endTime, type) {
    const lastSegment = segments[segments.length - 1];

    if (
        lastSegment &&
        lastSegment.processId === processId &&
        lastSegment.type === type &&
        lastSegment.endTime === startTime
    ) {
        lastSegment.endTime = endTime;
    } else {
        segments.push({
            processId,
            startTime,
            endTime,
            type
        });
    }
}

export function simulateRoundRobin(
    processes,
    quantum = 15,
    contextSwitch = 4
) {
    // Cria cópias dos processos
    const originalOrder = processes.map((process, index) => ({
        ...process,
        originalIndex: index,
        remainingTime: process.burstTime,
        completionTime: null
    }));

    // Ordena pela chegada, mantendo a ordem original em caso de empate
    const tasks = [...originalOrder].sort((a, b) =>
        a.arrivalTime - b.arrivalTime ||
        a.originalIndex - b.originalIndex
    );

    const segments = [];
    const readyQueue = [];

    let currentTime = 0;
    let completed = 0;
    let currentIndex = 0;
    let lastProcessId = null;

    while (completed < tasks.length) {

        // Adiciona à fila os processos que já chegaram
        while (
            currentIndex < tasks.length &&
            tasks[currentIndex].arrivalTime <= currentTime
        ) {
            readyQueue.push(tasks[currentIndex]);
            currentIndex++;
        }

        // Se não houver processo pronto, avança até a próxima chegada
        if (readyQueue.length === 0) {
            const nextArrival = tasks[currentIndex].arrivalTime;

            addSegment(
                segments,
                "CPU Ociosa",
                currentTime,
                nextArrival,
                "idle"
            );

            currentTime = nextArrival;
            continue;
        }

        const selected = readyQueue.shift();

        // Verifica se existe troca de contexto
        if (
            lastProcessId !== null &&
            lastProcessId !== selected.id
        ) {
            addSegment(
                segments,
                "Troca de Contexto",
                currentTime,
                currentTime + contextSwitch,
                "context-switch"
            );

            currentTime += contextSwitch;

            // Adiciona processos que chegaram durante a troca
            while (
                currentIndex < tasks.length &&
                tasks[currentIndex].arrivalTime <= currentTime
            ) {
                readyQueue.push(tasks[currentIndex]);
                currentIndex++;
            }
        }

        // Executa pelo quantum ou pelo tempo restante
        const executionTime = Math.min(
            quantum,
            selected.remainingTime
        );

        addSegment(
            segments,
            selected.id,
            currentTime,
            currentTime + executionTime,
            "execution"
        );

        selected.remainingTime -= executionTime;
        currentTime += executionTime;

        // Adiciona processos que chegaram durante a execução
        while (
            currentIndex < tasks.length &&
            tasks[currentIndex].arrivalTime <= currentTime
        ) {
            readyQueue.push(tasks[currentIndex]);
            currentIndex++;
        }

        // Verifica se o processo terminou
        if (selected.remainingTime === 0) {
            selected.completionTime = currentTime;
            completed++;
        } else {
            // Retorna o processo ao final da fila
            readyQueue.push(selected);
        }

        lastProcessId = selected.id;
    }

    return {
        algorithm: "Round Robin",
        segments,

        // Retorna os processos na ordem original
        processes: originalOrder
            .sort((a, b) => a.originalIndex - b.originalIndex)
            .map(process => ({
                id: process.id,
                arrivalTime: process.arrivalTime,
                burstTime: process.burstTime,
                priority: process.priority,
                completionTime: process.completionTime
            }))
    };
}
