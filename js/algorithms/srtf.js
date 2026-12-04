
function getProcessIndex(id) {
    return Number(id.replace("T", ""));
}

function addSegment(segments, processId, startTime, endTime, type) {
    const lastSegment = segments[segments.length - 1];

    // Junta intervalos consecutivos do mesmo processo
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

export function simulateSRTF(processes) {

    // Cria cópias para não alterar os dados originais
    const tasks = processes.map(process => ({
        ...process,
        remainingTime: process.burstTime,
        completionTime: null
    }));

    const segments = [];
    let currentTime = 0;
    let completed = 0;

    while (completed < tasks.length) {

        // Seleciona os processos que já chegaram e não terminaram
        const available = tasks.filter(process =>
            process.arrivalTime <= currentTime &&
            process.remainingTime > 0
        );

        // Se não existe processo disponível, a CPU fica ociosa
        if (available.length === 0) {

            addSegment(
                segments,
                "CPU Ociosa",
                currentTime,
                currentTime + 1,
                "idle"
            );

            currentTime++;
            continue;
        }

        // Ordena pelo menor tempo restante
        // Em caso de empate, vence o processo de menor índice
        available.sort((a, b) => {
            if (a.remainingTime !== b.remainingTime) {
                return a.remainingTime - b.remainingTime;
            }

            return getProcessIndex(a.id) - getProcessIndex(b.id);
        });

        const selected = available[0];

        // Executa durante uma unidade de tempo
        addSegment(
            segments,
            selected.id,
            currentTime,
            currentTime + 1,
            "execution"
        );

        selected.remainingTime--;
        currentTime++;

        // Verifica se o processo terminou
        if (selected.remainingTime === 0) {
            selected.completionTime = currentTime;
            completed++;
        }
    }

    return {
        algorithm: "SRTF",
        segments,
        processes: tasks.map(process => ({
            id: process.id,
            arrivalTime: process.arrivalTime,
            burstTime: process.burstTime,
            priority: process.priority,
            completionTime: process.completionTime
        }))
    };
}
