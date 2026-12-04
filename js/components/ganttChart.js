
export function renderGanttChart(segments, container) {
    container.innerHTML = "";

    const chart = document.createElement("div");
    chart.className = "gantt-chart";

    const totalTime = Math.max(
        ...segments.map(segment => segment.endTime)
    );

    segments.forEach(segment => {
        const block = document.createElement("div");

        const duration = segment.endTime - segment.startTime;

        block.className = segment.type === "idle"
            ? "gantt-segment idle"
            : `gantt-segment process-${segment.processId.toLowerCase()}`;

        block.style.flexGrow = duration;

        const name = document.createElement("strong");
        name.textContent = segment.processId;

        const durationLabel = document.createElement("span");
        durationLabel.textContent = `${duration} u.t.`;

        block.appendChild(name);
        block.appendChild(durationLabel);

        chart.appendChild(block);
    });

    const timeline = document.createElement("div");
    timeline.className = "gantt-timeline";

    segments.forEach((segment, index) => {
        const tick = document.createElement("span");

        tick.textContent = index === 0
            ? segment.startTime
            : segment.endTime;

        timeline.appendChild(tick);
    });

    container.appendChild(chart);
    container.appendChild(timeline);
}
