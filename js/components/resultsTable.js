
export function renderResultsTable(metrics, container) {
    container.innerHTML = "";

    const table = document.createElement("table");

    table.innerHTML = `
        <thead>
            <tr>
                <th>PROCESSO</th>
                <th>CHEGADA</th>
                <th>DURAÇÃO</th>
                <th>CONCLUSÃO</th>
                <th>TEMPO DE VIDA</th>
                <th>TEMPO DE ESPERA</th>
            </tr>
        </thead>
        <tbody></tbody>
    `;

    const tbody = table.querySelector("tbody");

    metrics.processes.forEach(process => {
        const row = document.createElement("tr");

        const values = [
            process.id,
            process.arrivalTime,
            process.burstTime,
            process.completionTime,
            process.turnaroundTime,
            process.waitingTime
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });

    container.appendChild(table);
}
