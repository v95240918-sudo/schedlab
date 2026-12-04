
function getProcessIndex(id) {
    return Number(id.replace("T", ""));
}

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

export function simulatePriority(processes) {
    const tasks = processes.map(process => ({
        ...process,
        remainingTime: process.burstTime,
        completionTime: null
    }));

    const segments = [];
    let currentTime = 0;
    let completed = 0;

    while (completed < tasks.length) {
        const available = tasks.filter(process =>
            process.arrivalTime <= currentTime &&
            process.remainingTime > 0
        );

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

        available.sort((a, b) => {
            if (a.priority !== b.priority) {
                return b.priority - a.priority;
            }

            return getProcessIndex(a.id) - getProcessIndex(b.id);
        });

        const selected = available[0];

        addSegment(
            segments,
            selected.id,
            currentTime,
            currentTime + 1,
            "execution"
        );

        selected.remainingTime--;
        currentTime++;

        if (selected.remainingTime === 0) {
            selected.completionTime = currentTime;
            completed++;
        }
    }

    return {
        algorithm: "Priority",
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
