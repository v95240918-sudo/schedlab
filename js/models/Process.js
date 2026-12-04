
export default class Process {
    constructor(id, arrivalTime, burstTime, priority) {
        this.id = id;
        this.arrivalTime = arrivalTime;
        this.burstTime = burstTime;
        this.priority = priority;

        // Tempo de execução que ainda falta
        this.remainingTime = burstTime;

        // Instante em que o processo termina
        this.completionTime = null;
    }
}
