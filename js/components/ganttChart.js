
export function renderGanttChart(segments, container) {
    container.innerHTML = "";

    if (!segments || segments.length === 0) {
        container.textContent = "Nenhuma simulação disponível.";
        return;
    }

    const chart = document.createElement("div");
    chart.className = "gantt-chart";

    const timeline = document.createElement("div");
    timeline.className = "gantt-timeline";

    const totalTime = segments[segments.length - 1].endTime;

    // Criação dos blocos do gráfico
    segments.forEach(segment => {
        const block = document.createElement("div");

        const duration = segment.endTime - segment.startTime;

        let className = "gantt-segment";
        let label = segment.processId;

        if (segment.type === "idle") {
            className += " idle";
            label = "CPU Ociosa";

        } else if (segment.type === "context-switch") {
            className += " context-switch";
            label = "Troca de Contexto";

        } else {
            className += ` process-${segment.processId.toLowerCase()}`;
        }

        // Abreviações para segmentos estreitos
        if (duration <= 5) {
            className += " compact";

            if (segment.type === "context-switch") {
                label = "TC";
            } else if (segment.type === "idle") {
                label = "OC";
            }
        }

        block.className = className;
        block.style.flexGrow = duration;
        block.style.flexBasis = "0";
        block.style.minWidth = "0";

        block.title =
            `${label}: ${segment.startTime} até ${segment.endTime} (${duration} u.t.)`;

        const name = document.createElement("strong");
        name.textContent = label;

        const durationLabel = document.createElement("span");
        durationLabel.textContent = `${duration} u.t.`;

        block.appendChild(name);
        block.appendChild(durationLabel);

        chart.appendChild(block);
    });

    // Criação dos horários da linha do tempo
    function addTick(time, position) {
        const tick = document.createElement("span");

        tick.className = "gantt-tick";
        tick.textContent = time;

        tick.style.left = `${(time / totalTime) * 100}%`;

        if (position === "first") {
            tick.style.transform = "translateX(0)";
        } else if (position === "last") {
            tick.style.transform = "translateX(-100%)";
        } else {
            tick.style.transform = "translateX(-50%)";
        }

        timeline.appendChild(tick);
    }

    addTick(segments[0].startTime, "first");

    segments.forEach((segment, index) => {
        const isLast = index === segments.length - 1;

        addTick(
            segment.endTime,
            isLast ? "last" : "middle"
        );
    });

    container.appendChild(chart);
    container.appendChild(timeline);
}
