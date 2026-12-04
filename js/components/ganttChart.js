
export function renderGanttChart(segments, container) {
    container.innerHTML = "";

    if (!segments || segments.length === 0) {
        container.textContent = "Nenhuma simulação disponível.";
        return;
    }

    const totalTime = Math.max(
        ...segments.map(segment => segment.endTime)
    );

    if (totalTime <= 0) {
        container.textContent = "Não há intervalos para exibir.";
        return;
    }

    // Identifica os processos da simulação
    const processIds = [
        ...new Set(
            segments
                .filter(segment =>
                    segment.type !== "idle" &&
                    segment.type !== "context-switch"
                )
                .map(segment => segment.processId)
        )
    ].sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true })
    );

    // Define uma cor consistente para cada processo
    function getProcessColor(processId) {
        const number = Number(processId.replace(/\D/g, "")) || 1;
        const hue = (number * 67) % 360;

        return `hsl(${hue}, 65%, 52%)`;
    }

    // Define o intervalo das marcações do tempo
    function getTickInterval(time) {
        if (time <= 20) return 1;
        if (time <= 100) return 5;
        if (time <= 250) return 10;
        if (time <= 500) return 20;

        return 50;
    }

    const tickInterval = getTickInterval(totalTime);
    const tickStepPercent = (tickInterval / totalTime) * 100;

    // Estrutura principal
    const chart = document.createElement("div");
    chart.className = "gantt-lanes-chart";

    const rows = document.createElement("div");
    rows.className = "gantt-lanes-rows";

    // Cria uma linha do gráfico
    function createLane(label, laneSegments, isCpuLane = false) {
        const row = document.createElement("div");
        row.className = "gantt-lane";

        if (isCpuLane) {
            row.classList.add("cpu-lane");
        }

        const name = document.createElement("div");
        name.className = "gantt-lane-name";
        name.textContent = label;

        const track = document.createElement("div");
        track.className = "gantt-lane-track";

        // Grade vertical sincronizada com o eixo do tempo
        track.style.backgroundImage = `
            repeating-linear-gradient(
                to right,
                transparent 0,
                transparent calc(${tickStepPercent}% - 1px),
                rgba(148, 163, 184, 0.18) calc(${tickStepPercent}% - 1px),
                rgba(148, 163, 184, 0.18) ${tickStepPercent}%
            )
        `;

        laneSegments.forEach(segment => {
            const block = document.createElement("div");

            const duration = segment.endTime - segment.startTime;

            const left = (segment.startTime / totalTime) * 100;
            const width = (duration / totalTime) * 100;

            block.className = "gantt-lane-segment";

            block.style.left = `${left}%`;
            block.style.width = `${width}%`;

            let description = "";

            if (segment.type === "idle") {
                block.classList.add("idle-segment");
                block.textContent = "OC";
                description = "CPU Ociosa";

            } else if (segment.type === "context-switch") {
                block.classList.add("context-switch-segment");
                block.textContent = "TC";
                description = "Troca de Contexto";

            } else {
                block.classList.add("process-segment");

                block.style.backgroundColor =
                    getProcessColor(segment.processId);

                block.textContent = segment.processId;
                description = segment.processId;
            }

            block.title =
                `${description}: ${segment.startTime} até ${segment.endTime} ` +
                `(${duration} u.t.)`;

            track.appendChild(block);
        });

        row.appendChild(name);
        row.appendChild(track);

        rows.appendChild(row);
    }

    // Linha da CPU: ociosidade e trocas de contexto
    const specialSegments = segments.filter(segment =>
        segment.type === "idle" ||
        segment.type === "context-switch"
    );

    if (specialSegments.length > 0) {
        createLane("CPU", specialSegments, true);
    }

    // Uma linha exclusiva para cada processo
    processIds.forEach(processId => {
        const processSegments = segments.filter(segment =>
            segment.processId === processId &&
            segment.type !== "idle" &&
            segment.type !== "context-switch"
        );

        createLane(processId, processSegments);
    });

    // Eixo horizontal do tempo
    const timelineRow = document.createElement("div");
    timelineRow.className = "gantt-lane-timeline";

    const timelineLabel = document.createElement("div");
    timelineLabel.className = "gantt-lane-name";
    timelineLabel.textContent = "Tempo";

    const ruler = document.createElement("div");
    ruler.className = "gantt-lane-ruler";

    // Gera as marcações numéricas
    const ticks = [];

    for (let time = 0; time <= totalTime; time += tickInterval) {
        ticks.push(time);
    }

    // Garante que o instante final seja exibido
    if (ticks[ticks.length - 1] !== totalTime) {
        ticks.push(totalTime);
    }

    ticks.forEach(time => {
        const tick = document.createElement("span");

        tick.className = "gantt-lane-tick";
        tick.textContent = time;
        tick.style.left = `${(time / totalTime) * 100}%`;

        if (time === 0) {
            tick.classList.add("first-tick");
        }

        if (time === totalTime) {
            tick.classList.add("last-tick");
        }

        ruler.appendChild(tick);
    });

    timelineRow.appendChild(timelineLabel);
    timelineRow.appendChild(ruler);

    chart.appendChild(rows);
    chart.appendChild(timelineRow);

    container.appendChild(chart);
}
