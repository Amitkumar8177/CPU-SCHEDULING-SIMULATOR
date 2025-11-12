// CPU Scheduling Simulator - Pure JavaScript Implementation
class CPUScheduler {
    constructor() {
        this.processes = [];
        this.currentAlgorithm = 'fcfs';
        this.timeQuantum = 2;
        this.currentTime = 0;
        this.isRunning = false;
        this.simulationSpeed = 5;
        this.results = null;
        this.algorithmComparisons = [];
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateDisplay();
        this.showNotification('CPU Scheduler loaded successfully!', 'success');
    }

    setupEventListeners() {
        // Algorithm selection
        document.querySelectorAll('input[name="algorithm"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.currentAlgorithm = e.target.value;
                this.updateAlgorithmInfo();
                this.toggleTimeQuantumSection();
            });
        });

        // Time quantum
        document.getElementById('timeQuantum').addEventListener('change', (e) => {
            this.timeQuantum = parseInt(e.target.value) || 2;
            this.updateAlgorithmInfo();
        });

        // File upload
        const uploadZone = document.getElementById('uploadZone');
        const fileInput = document.getElementById('fileInput');

        uploadZone.addEventListener('click', () => fileInput.click());
        uploadZone.addEventListener('dragover', this.handleDragOver.bind(this));
        uploadZone.addEventListener('dragleave', this.handleDragLeave.bind(this));
        uploadZone.addEventListener('drop', this.handleDrop.bind(this));
        fileInput.addEventListener('change', this.handleFileSelect.bind(this));

        // Process form
        document.getElementById('processForm').addEventListener('submit', this.handleAddProcess.bind(this));

        // Simulation controls
        document.getElementById('runBtn').addEventListener('click', this.runSimulation.bind(this));
        document.getElementById('stepBtn').addEventListener('click', this.stepSimulation.bind(this));
        document.getElementById('resetBtn').addEventListener('click', this.resetSimulation.bind(this));

        // Speed control
        document.getElementById('speedSlider').addEventListener('input', (e) => {
            this.simulationSpeed = parseInt(e.target.value);
        });

        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.target.getAttribute('data-tab');
                this.switchTab(tabName);
            });
        });

        // Export buttons
        document.getElementById('exportBtn').addEventListener('click', this.exportResults.bind(this));
        document.getElementById('exportComparisonBtn').addEventListener('click', this.exportComparison.bind(this));

        // Tooltips
        this.setupTooltips();
    }

    setupTooltips() {
        const tooltip = document.getElementById('tooltip');
        document.querySelectorAll('[data-tooltip]').forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                const text = e.target.getAttribute('data-tooltip');
                tooltip.textContent = text;
                tooltip.classList.add('show');
                
                const rect = e.target.getBoundingClientRect();
                tooltip.style.left = rect.left + 'px';
                tooltip.style.top = (rect.bottom + 10) + 'px';
            });

            element.addEventListener('mouseleave', () => {
                tooltip.classList.remove('show');
            });
        });
    }

    // File Upload Handlers
    handleDragOver(e) {
        e.preventDefault();
        e.target.classList.add('drag-over');
    }

    handleDragLeave(e) {
        e.preventDefault();
        e.target.classList.remove('drag-over');
    }

    handleDrop(e) {
        e.preventDefault();
        e.target.classList.remove('drag-over');
        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0) {
            this.processFile(files[0]);
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.processFile(file);
        }
    }

    async processFile(file) {
        const fileExtension = file.name.split('.').pop().toLowerCase();
        const allowedExtensions = [
            'csv', 'json', 'txt', 'xlsx', 'xls', 'pdf', 'docx', 'py', 
            'jpg', 'jpeg', 'png', 'mp4', 'avi', 'mov'
        ];

        if (!allowedExtensions.includes(fileExtension)) {
            this.showNotification('Unsupported file type. Please upload supported formats.', 'error');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            this.showNotification('File too large. Please upload files smaller than 5MB.', 'error');
            return;
        }

        try {
            this.showNotification('Processing file...', 'info');
            const processes = await this.parseFile(file, fileExtension);
            
            if (processes.length > 0) {
                this.processes.push(...processes);
                this.updateDisplay();
                this.showNotification(`Successfully extracted ${processes.length} processes from ${fileExtension.toUpperCase()} file`, 'success');
            } else {
                this.showNotification('No valid process data found in file', 'warning');
            }
        } catch (error) {
            this.showNotification(`Failed to process ${fileExtension.toUpperCase()} file: ${error.message}`, 'error');
        }
    }

    async parseFile(file, extension) {
        const content = await this.readFileContent(file);
        const sizeKB = file.size / 1024;
        const sizeMB = file.size / (1024 * 1024);

        switch (extension) {
            case 'csv':
                return this.parseCSV(content);
            case 'json':
                return this.parseJSON(content);
            case 'txt':
                return this.parseTXT(content);
            case 'py':
                return this.parsePython(content);
            case 'xlsx':
            case 'xls':
                return this.parseSpreadsheet(sizeKB);
            case 'pdf':
                return this.parsePDF(sizeKB);
            case 'docx':
                return this.parseDocument(sizeKB);
            case 'jpg':
            case 'jpeg':
            case 'png':
                return this.parseImage(sizeKB);
            case 'mp4':
            case 'avi':
            case 'mov':
                return this.parseVideo(sizeMB);
            default:
                throw new Error('Unsupported file format');
        }
    }

    readFileContent(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }

    parseCSV(content) {
        const lines = content.split('\n').filter(line => line.trim());
        if (lines.length < 2) return [];

        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        const processes = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());
            const process = {};

            headers.forEach((header, index) => {
                const value = values[index];
                if (header.includes('process') || header.includes('id')) {
                    process.processId = value;
                } else if (header.includes('arrival')) {
                    process.arrivalTime = parseInt(value) || 0;
                } else if (header.includes('burst')) {
                    process.burstTime = parseInt(value) || 1;
                } else if (header.includes('priority')) {
                    process.priority = parseInt(value) || 0;
                }
            });

            if (process.processId && process.burstTime) {
                processes.push(this.createProcess(process));
            }
        }

        return processes;
    }

    parseJSON(content) {
        try {
            const data = JSON.parse(content);
            const processArray = Array.isArray(data) ? data : data.processes || [];

            return processArray.map((p, index) => this.createProcess({
                processId: p.processId || p.id || p.name || `JSON_P${index + 1}`,
                arrivalTime: parseInt(p.arrivalTime || p.arrival) || 0,
                burstTime: parseInt(p.burstTime || p.burst) || Math.max(1, index + 1),
                priority: parseInt(p.priority) || 0
            }));
        } catch (error) {
            throw new Error('Invalid JSON format');
        }
    }

    parseTXT(content) {
        const lines = content.split('\n').filter(line => line.trim());
        const processes = [];

        for (const line of lines) {
            const parts = line.split(/\s+/).filter(p => p.trim());
            if (parts.length >= 3) {
                processes.push(this.createProcess({
                    processId: parts[0],
                    arrivalTime: parseInt(parts[1]) || 0,
                    burstTime: parseInt(parts[2]) || 1,
                    priority: parseInt(parts[3]) || 0
                }));
            }
        }

        return processes;
    }

    parsePython(content) {
        const lines = content.split('\n');
        let functionCount = 0;
        let classCount = 0;
        let loopCount = 0;

        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('def ')) functionCount++;
            if (trimmed.startsWith('class ')) classCount++;
            if (trimmed.includes('for ') || trimmed.includes('while ')) loopCount++;
        }

        const processes = [];

        if (functionCount > 0) {
            processes.push(this.createProcess({
                processId: 'FUNC_EXEC',
                arrivalTime: 0,
                burstTime: functionCount * 2,
                priority: 1
            }));
        }

        if (classCount > 0) {
            processes.push(this.createProcess({
                processId: 'CLASS_INIT',
                arrivalTime: 1,
                burstTime: classCount * 3,
                priority: 2
            }));
        }

        if (loopCount > 0) {
            processes.push(this.createProcess({
                processId: 'LOOP_EXEC',
                arrivalTime: 2,
                burstTime: loopCount * 5,
                priority: 3
            }));
        }

        processes.push(this.createProcess({
            processId: 'MAIN_EXEC',
            arrivalTime: 0,
            burstTime: Math.max(Math.floor(lines.length / 10), 5),
            priority: 0
        }));

        return processes;
    }

    parseSpreadsheet(sizeKB) {
        const processCount = Math.min(Math.ceil(sizeKB / 10), 10);
        const processes = [];

        for (let i = 1; i <= processCount; i++) {
            processes.push(this.createProcess({
                processId: `XLS_P${i}`,
                arrivalTime: (i - 1) * 2,
                burstTime: Math.ceil(sizeKB / 20),
                priority: i
            }));
        }

        return processes;
    }

    parsePDF(sizeKB) {
        const pageEstimate = Math.ceil(sizeKB / 50);
        const processes = [];

        for (let i = 1; i <= Math.min(pageEstimate, 5); i++) {
            processes.push(this.createProcess({
                processId: `PDF_P${i}`,
                arrivalTime: (i - 1) * 2,
                burstTime: Math.ceil(sizeKB / 20),
                priority: i
            }));
        }

        return processes;
    }

    parseDocument(sizeKB) {
        const wordEstimate = Math.ceil(sizeKB * 200); // Rough word estimate
        const processCount = Math.min(Math.ceil(wordEstimate / 100), 5);
        const processes = [];

        for (let i = 1; i <= processCount; i++) {
            processes.push(this.createProcess({
                processId: `DOC_P${i}`,
                arrivalTime: (i - 1) * 3,
                burstTime: Math.ceil(wordEstimate / 50),
                priority: i
            }));
        }

        return processes;
    }

    parseImage(sizeKB) {
        const processes = [
            { processId: 'IMG_LOAD', arrivalTime: 0, burstTime: Math.ceil(sizeKB / 100), priority: 1 },
            { processId: 'IMG_DECODE', arrivalTime: 1, burstTime: Math.ceil(sizeKB / 50), priority: 2 },
            { processId: 'IMG_PROCESS', arrivalTime: 3, burstTime: Math.ceil(sizeKB / 25), priority: 3 },
            { processId: 'IMG_RENDER', arrivalTime: 5, burstTime: Math.ceil(sizeKB / 75), priority: 4 }
        ];

        return processes.map(p => this.createProcess(p));
    }

    parseVideo(sizeMB) {
        const processes = [
            { processId: 'VID_LOAD', arrivalTime: 0, burstTime: Math.ceil(sizeMB * 2), priority: 1 },
            { processId: 'VID_DECODE', arrivalTime: 2, burstTime: Math.ceil(sizeMB * 5), priority: 2 },
            { processId: 'VID_PROCESS', arrivalTime: 5, burstTime: Math.ceil(sizeMB * 8), priority: 3 },
            { processId: 'VID_ENCODE', arrivalTime: 10, burstTime: Math.ceil(sizeMB * 6), priority: 4 }
        ];

        return processes.map(p => this.createProcess(p));
    }

    createProcess(processData) {
        return {
            id: Date.now() + Math.random(),
            processId: processData.processId || `P${this.processes.length + 1}`,
            arrivalTime: Math.max(0, processData.arrivalTime || 0),
            burstTime: Math.max(1, processData.burstTime || 1),
            priority: Math.max(0, processData.priority || 0)
        };
    }

    handleAddProcess(e) {
        e.preventDefault();
        
        const processId = document.getElementById('processId').value.trim();
        const arrivalTime = parseInt(document.getElementById('arrivalTime').value) || 0;
        const burstTime = parseInt(document.getElementById('burstTime').value);
        const priority = parseInt(document.getElementById('priority').value) || 0;

        if (!processId || !burstTime || burstTime < 1) {
            this.showNotification('Please provide valid Process ID and Burst Time', 'error');
            return;
        }

        const process = this.createProcess({
            processId,
            arrivalTime,
            burstTime,
            priority
        });

        this.processes.push(process);
        this.updateDisplay();
        
        // Reset form
        document.getElementById('processForm').reset();
        
        this.showNotification(`Process ${processId} added successfully`, 'success');
    }

    updateAlgorithmInfo() {
        const algorithmNames = {
            'fcfs': 'FCFS',
            'sjf': 'SJF',
            'priority': 'Priority',
            'rr': 'RR',
            'srtf': 'SRTF'
        };

        document.getElementById('algorithmType').textContent = algorithmNames[this.currentAlgorithm];
        document.getElementById('isPreemptive').textContent = ['srtf', 'rr'].includes(this.currentAlgorithm) ? 'Yes' : 'No';
        document.getElementById('quantumDisplay').textContent = this.currentAlgorithm === 'rr' ? this.timeQuantum : 'N/A';
    }

    toggleTimeQuantumSection() {
        const section = document.getElementById('timeQuantumSection');
        section.style.display = this.currentAlgorithm === 'rr' ? 'block' : 'none';
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab panels
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');
    }

    async runSimulation() {
        if (this.processes.length === 0) {
            this.showNotification('Please add processes before running simulation', 'error');
            return;
        }

        if (this.isRunning) {
            this.showNotification('Simulation is already running', 'warning');
            return;
        }

        try {
            this.isRunning = true;
            this.currentTime = 0;
            this.updateSimulationStatus();

            this.showNotification('Running simulation...', 'info');

            // Run selected algorithm
            this.results = await this.runSchedulingAlgorithm(this.processes, this.currentAlgorithm, this.timeQuantum);
            
            // Run comparison for all algorithms
            this.algorithmComparisons = await this.compareAlgorithms(this.processes);
            
            this.updateDisplay();
            this.showNotification(`${this.currentAlgorithm.toUpperCase()} simulation completed successfully`, 'success');
        } catch (error) {
            this.showNotification(`Simulation failed: ${error.message}`, 'error');
        } finally {
            this.isRunning = false;
            this.updateSimulationStatus();
        }
    }

    stepSimulation() {
        this.showNotification('Step-by-step simulation feature coming soon', 'info');
    }

    resetSimulation() {
        this.isRunning = false;
        this.currentTime = 0;
        this.results = null;
        this.algorithmComparisons = [];
        
        this.updateDisplay();
        this.updateSimulationStatus();
        
        this.showNotification('Simulation reset successfully', 'success');
    }

    async runSchedulingAlgorithm(processes, algorithm, timeQuantum = 2) {
        const processesCopy = processes.map(p => ({ ...p }));
        
        switch (algorithm) {
            case 'fcfs':
                return this.runFCFS(processesCopy);
            case 'sjf':
                return this.runSJF(processesCopy);
            case 'priority':
                return this.runPriority(processesCopy);
            case 'rr':
                return this.runRoundRobin(processesCopy, timeQuantum);
            case 'srtf':
                return this.runSRTF(processesCopy);
            default:
                throw new Error(`Unknown algorithm: ${algorithm}`);
        }
    }

    runFCFS(processes) {
        const sortedProcesses = processes.sort((a, b) => a.arrivalTime - b.arrivalTime);
        const executions = [];
        let currentTime = 0;

        for (const process of sortedProcesses) {
            if (currentTime < process.arrivalTime) {
                currentTime = process.arrivalTime;
            }

            const startTime = currentTime;
            const endTime = currentTime + process.burstTime;

            executions.push({
                processId: process.processId,
                startTime,
                endTime
            });

            currentTime = endTime;
        }

        return this.calculateResults(processes, executions);
    }

    runSJF(processes) {
        const executions = [];
        const remaining = [...processes];
        let currentTime = 0;

        while (remaining.length > 0) {
            const available = remaining.filter(p => p.arrivalTime <= currentTime && p.burstTime > 0);
            
            if (available.length === 0) {
                const nextArrivalTime = remaining.filter(p => p.burstTime > 0).reduce((min, p) => Math.min(min, p.arrivalTime), Infinity);
                if (nextArrivalTime === Infinity) break; // No more processes to run
                currentTime = nextArrivalTime;
                continue;
            }

            const shortest = available.reduce((min, current) => 
                current.burstTime < min.burstTime ? current : min
            );

            const startTime = currentTime;
            const endTime = currentTime + shortest.burstTime;

            executions.push({
                processId: shortest.processId,
                startTime,
                endTime
            });

            currentTime = endTime;
            remaining.splice(remaining.indexOf(shortest), 1);
        }

        return this.calculateResults(processes, executions);
    }

    runPriority(processes) {
        const executions = [];
        const remaining = [...processes];
        let currentTime = 0;

        while (remaining.length > 0) {
            const available = remaining.filter(p => p.arrivalTime <= currentTime && p.burstTime > 0);
            
            if (available.length === 0) {
                const nextArrivalTime = remaining.filter(p => p.burstTime > 0).reduce((min, p) => Math.min(min, p.arrivalTime), Infinity);
                if (nextArrivalTime === Infinity) break; // No more processes to run
                currentTime = nextArrivalTime;
                continue;
            }

            // Lower priority value means higher priority
            const highestPriority = available.reduce((min, current) => 
                current.priority < min.priority ? current : min
            );

            const startTime = currentTime;
            const endTime = currentTime + highestPriority.burstTime;

            executions.push({
                processId: highestPriority.processId,
                startTime,
                endTime
            });

            currentTime = endTime;
            remaining.splice(remaining.indexOf(highestPriority), 1);
        }

        return this.calculateResults(processes, executions);
    }

    runRoundRobin(processes, timeQuantum) {
        const executions = [];
        const processStates = processes.map(p => ({
            ...p,
            remainingTime: p.burstTime,
            firstResponseTime: null
        }));

        const queue = [];
        let currentTime = 0;
        let processIndex = 0;

        // Add initial processes to queue
        processStates.sort((a, b) => a.arrivalTime - b.arrivalTime); // Ensure processes are sorted by arrival time for initial queueing

        while (queue.length > 0 || processIndex < processStates.length || processStates.some(p => p.remainingTime > 0)) {
            // Add newly arrived processes to the queue
            while (processIndex < processStates.length && processStates[processIndex].arrivalTime <= currentTime) {
                queue.push(processStates[processIndex]);
                processIndex++;
            }

            if (queue.length === 0) {
                // If queue is empty, and there are still processes to arrive, advance time to the next arrival
                const nextArrivalTime = processStates.filter(p => p.remainingTime > 0 && p.arrivalTime > currentTime).reduce((min, p) => Math.min(min, p.arrivalTime), Infinity);
                if (nextArrivalTime === Infinity) break; // No more processes to run or arrive
                currentTime = nextArrivalTime;
                continue;
            }

            const currentProcess = queue.shift();
            const executionTime = Math.min(currentProcess.remainingTime, timeQuantum);
            const startTime = currentTime;
            const endTime = currentTime + executionTime;

            if (currentProcess.firstResponseTime === null) {
                currentProcess.firstResponseTime = startTime;
            }

            executions.push({
                processId: currentProcess.processId,
                startTime,
                endTime
            });

            currentTime = endTime;
            currentProcess.remainingTime -= executionTime;

            // Add newly arrived processes before re-queueing
            while (processIndex < processStates.length && processStates[processIndex].arrivalTime <= currentTime) {
                queue.push(processStates[processIndex]);
                processIndex++;
            }

            if (currentProcess.remainingTime > 0) {
                queue.push(currentProcess);
            }
        }

        return this.calculateResults(processes, executions);
    }

    runSRTF(processes) {
        const executions = [];
        const processStates = processes.map(p => ({
            ...p,
            remainingTime: p.burstTime,
            firstResponseTime: null
        }));

        let currentTime = 0;
        let currentProcess = null;
        let lastStartTime = 0;

        while (processStates.some(p => p.remainingTime > 0)) {
            const available = processStates.filter(
                p => p.arrivalTime <= currentTime && p.remainingTime > 0
            );

            if (available.length === 0) {
                const nextArrivalTime = processStates.filter(p => p.remainingTime > 0).reduce((min, p) => Math.min(min, p.arrivalTime), Infinity);
                if (nextArrivalTime === Infinity) break; // No more processes to run
                currentTime = nextArrivalTime;
                continue;
            }

            const shortest = available.reduce((min, current) => 
                current.remainingTime < min.remainingTime ? current : min
            );

            if (currentProcess && currentProcess !== shortest) {
                executions.push({
                    processId: currentProcess.processId,
                    startTime: lastStartTime,
                    endTime: currentTime,
                    isPreemption: true
                });
            }

            if (currentProcess !== shortest) {
                currentProcess = shortest;
                lastStartTime = currentTime;
                
                if (currentProcess.firstResponseTime === null) {
                    currentProcess.firstResponseTime = currentTime;
                }
            }

            currentTime++;
            currentProcess.remainingTime--;

            if (currentProcess.remainingTime === 0) {
                executions.push({
                    processId: currentProcess.processId,
                    startTime: lastStartTime,
                    endTime: currentTime
                });
                
                currentProcess = null;
            }
        }

        return this.calculateResults(processes, executions);
    }

    calculateResults(processes, executions) {
        const processMetrics = processes.map(process => {
            const processExecutions = executions.filter(exec => exec.processId === process.processId);
            
            // Handle cases where a process might not have executed
            if (processExecutions.length === 0) {
                return {
                    processId: process.processId,
                    waitingTime: NaN, // Not applicable
                    turnaroundTime: NaN,
                    responseTime: NaN,
                    normalizedTurnaroundTime: NaN
                };
            }

            const startTime = Math.min(...processExecutions.map(exec => exec.startTime));
            const finishTime = Math.max(...processExecutions.map(exec => exec.endTime));
            const responseTime = startTime - process.arrivalTime;
            const turnaroundTime = finishTime - process.arrivalTime;
            const waitingTime = turnaroundTime - process.burstTime;
            const normalizedTurnaroundTime = turnaroundTime / process.burstTime;

            return {
                processId: process.processId,
                waitingTime,
                turnaroundTime,
                responseTime,
                normalizedTurnaroundTime
            };
        });

        const totalProcesses = processes.length;
        const executedProcessMetrics = processMetrics.filter(p => !isNaN(p.waitingTime)); // Filter out unexecuted processes
        
        const averageWaitingTime = executedProcessMetrics.reduce((sum, p) => sum + p.waitingTime, 0) / executedProcessMetrics.length;
        const averageTurnaroundTime = executedProcessMetrics.reduce((sum, p) => sum + p.turnaroundTime, 0) / executedProcessMetrics.length;
        const averageResponseTime = executedProcessMetrics.reduce((sum, p) => sum + p.responseTime, 0) / executedProcessMetrics.length;
        
        const totalTime = executions.length > 0 ? Math.max(...executions.map(exec => exec.endTime)) : 0;
        const totalBurstTime = processes.reduce((sum, p) => sum + p.burstTime, 0);
        const cpuUtilization = totalTime > 0 ? (totalBurstTime / totalTime) * 100 : 0;
        const throughput = totalTime > 0 ? executedProcessMetrics.length / totalTime : 0;


        return {
            executions,
            metrics: {
                averageWaitingTime,
                averageTurnaroundTime,
                averageResponseTime,
                cpuUtilization,
                throughput
            },
            processMetrics
        };
    }

    async compareAlgorithms(processes) {
        const algorithms = ['fcfs', 'sjf', 'priority', 'rr', 'srtf'];
        const comparisons = [];

        for (const algorithm of algorithms) {
            try {
                const result = await this.runSchedulingAlgorithm(processes, algorithm, 2);

                // Ensure metrics are numbers, handle potential NaN if no processes ran
                const avgWaitingTime = isNaN(result.metrics.averageWaitingTime) ? 0 : result.metrics.averageWaitingTime;
                const avgTurnaroundTime = isNaN(result.metrics.averageTurnaroundTime) ? 0 : result.metrics.averageTurnaroundTime;
                const avgResponseTime = isNaN(result.metrics.averageResponseTime) ? 0 : result.metrics.averageResponseTime;
                const cpuUtilization = isNaN(result.metrics.cpuUtilization) ? 0 : result.metrics.cpuUtilization;

                const waitingTimeScore = Math.max(0, 100 - (avgWaitingTime * 5));
                const turnaroundTimeScore = Math.max(0, 100 - (avgTurnaroundTime * 3));
                const responseTimeScore = Math.max(0, 100 - (avgResponseTime * 5));
                const cpuUtilizationScore = cpuUtilization;
                
                const overallScore = Math.round(
                    (waitingTimeScore * 0.3) +
                    (turnaroundTimeScore * 0.3) +
                    (responseTimeScore * 0.2) +
                    (cpuUtilizationScore * 0.2)
                );

                comparisons.push({
                    algorithm,
                    avgWaitingTime: avgWaitingTime,
                    avgTurnaroundTime: avgTurnaroundTime,
                    avgResponseTime: avgResponseTime,
                    cpuUtilization: cpuUtilization,
                    throughput: result.metrics.throughput,
                    overallScore: Math.min(100, Math.max(0, overallScore))
                });
            } catch (error) {
                console.error(`Error running ${algorithm} algorithm:`, error);
            }
        }

        return comparisons;
    }

    updateDisplay() {
        this.updateProcessTable();
        this.updateGanttChart();
        this.updateMetrics();
        this.updateComparison();
        this.updateQueue();
        this.updateAlgorithmInfo();
    }

    updateProcessTable() {
        const tbody = document.querySelector('#processTable tbody');
        tbody.innerHTML = '';

        this.processes.forEach(process => {
            const row = tbody.insertRow();
            
            let startTime = '-';
            let finishTime = '-';
            let status = 'Waiting';

            if (this.results) {
                const processExecutions = this.results.executions.filter(
                    exec => exec.processId === process.processId
                );
                
                if (processExecutions.length > 0) {
                    startTime = Math.min(...processExecutions.map(exec => exec.startTime));
                    finishTime = Math.max(...processExecutions.map(exec => exec.endTime));
                    // Simplified status for display, will be more accurate with step-by-step
                    status = finishTime <= this.currentTime ? 'Completed' : 'Running'; 
                    // A process is "Running" if its current time slice is within currentTime
                    // This simple check assumes instantaneous updates, true step-by-step needed for real 'Running' status
                    if (this.currentTime >= startTime && this.currentTime < finishTime && this.results.executions.some(exec => exec.processId === process.processId && this.currentTime >= exec.startTime && this.currentTime < exec.endTime)) {
                        status = 'Running';
                    } else if (this.currentTime < startTime) {
                         status = 'Waiting';
                    } else if (this.currentTime >= finishTime) {
                        status = 'Completed';
                    }
                }
            }

            row.innerHTML = `
                <td>${process.processId}</td>
                <td>${process.arrivalTime}</td>
                <td>${process.burstTime}</td>
                <td>${process.priority}</td>
                <td>${startTime}</td>
                <td>${finishTime}</td>
                <td><span class="status-badge ${status.toLowerCase()}">${status}</span></td>
            `;
        });
    }

    updateGanttChart() {
        const ganttChart = document.getElementById('ganttChart');
        
        if (!this.results || this.results.executions.length === 0) {
            ganttChart.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-chart-gantt"></i>
                    <p>Run a simulation to see the Gantt chart</p>
                </div>
            `;
            return;
        }

        const maxTime = Math.max(...this.results.executions.map(exec => exec.endTime));
        // Ensure at least some time units for visual scale, even if maxTime is 0
        const timeUnitsCount = Math.max(1, Math.ceil(maxTime / 2) + 1); 
        const timeUnits = Array.from({ length: timeUnitsCount }, (_, i) => i * 2);
        
        let html = '<div class="gantt-timeline">';
        timeUnits.forEach(time => {
            html += `<div class="gantt-time-unit">${time}</div>`;
        });
        html += '</div>';

        html += '<div class="gantt-processes">';
        
        this.processes.forEach((process, index) => {
            const processExecutions = this.results.executions.filter(
                exec => exec.processId === process.processId
            );
            
            html += `<div class="gantt-process-row">`;
            html += `<div class="gantt-process-label">${process.processId}</div>`;
            html += `<div style="position: relative; flex: 1; height: 40px;">`;
            
            processExecutions.forEach(exec => {
                const left = (exec.startTime / maxTime) * 100;
                const width = ((exec.endTime - exec.startTime) / maxTime) * 100;
                const colorClass = `process-color-${index % 8}`;
                
                html += `
                    <div class="gantt-process-bar ${colorClass}" 
                         style="position: absolute; left: ${left}%; width: ${width}%; top: 4px;"
                         title="${exec.processId}: ${exec.startTime}-${exec.endTime}">
                        ${exec.processId}
                    </div>
                `;
            });
            
            html += '</div></div>';
        });
        
        html += '</div>';
        
        ganttChart.innerHTML = html;
    }

    updateMetrics() {
        if (!this.results) {
            document.getElementById('avgWaitingTime').textContent = '--';
            document.getElementById('avgTurnaroundTime').textContent = '--';
            document.getElementById('avgResponseTime').textContent = '--';
            document.getElementById('cpuUtilization').textContent = '--';
            document.getElementById('throughputValue').textContent = '--';
            document.getElementById('efficiencyText').textContent = '0%';
            document.getElementById('efficiencyProgress').style.width = '0%';
            
            const tbody = document.querySelector('#metricsTable tbody');
            tbody.innerHTML = '';
            return;
        }

        const metrics = this.results.metrics;
        
        document.getElementById('avgWaitingTime').textContent = `${metrics.averageWaitingTime.toFixed(2)} ms`;
        document.getElementById('avgTurnaroundTime').textContent = `${metrics.averageTurnaroundTime.toFixed(2)} ms`;
        document.getElementById('avgResponseTime').textContent = `${metrics.averageResponseTime.toFixed(2)} ms`;
        document.getElementById('cpuUtilization').textContent = `${metrics.cpuUtilization.toFixed(1)}%`;
        document.getElementById('throughputValue').textContent = metrics.throughput.toFixed(2);
        document.getElementById('efficiencyText').textContent = `${metrics.cpuUtilization.toFixed(0)}%`;
        document.getElementById('efficiencyProgress').style.width = `${metrics.cpuUtilization}%`;

        // Update individual process metrics table
        const tbody = document.querySelector('#metricsTable tbody');
        tbody.innerHTML = '';

        this.results.processMetrics.forEach(metric => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${metric.processId}</td>
                <td>${isNaN(metric.waitingTime) ? '--' : metric.waitingTime.toFixed(2)} ms</td>
                <td>${isNaN(metric.turnaroundTime) ? '--' : metric.turnaroundTime.toFixed(2)} ms</td>
                <td>${isNaN(metric.responseTime) ? '--' : metric.responseTime.toFixed(2)} ms</td>
                <td>${isNaN(metric.normalizedTurnaroundTime) ? '--' : metric.normalizedTurnaroundTime.toFixed(2)}</td>
            `;
        });
    }

    updateComparison() {
        if (this.algorithmComparisons.length === 0) {
            document.getElementById('bestAlgorithmCard').style.display = 'none';
            document.getElementById('comparisonCharts').innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-balance-scale"></i>
                    <p>Run a simulation to see algorithm comparisons</p>
                </div>
            `;
            
            const tbody = document.querySelector('#comparisonTable tbody');
            tbody.innerHTML = '';
            return;
        }

        // Show best algorithm
        const bestAlgorithm = this.algorithmComparisons.reduce((best, current) => 
            current.overallScore > best.overallScore ? current : best
        );

        const algorithmNames = {
            'fcfs': 'First Come First Serve (FCFS)',
            'sjf': 'Shortest Job First (SJF)',
            'priority': 'Priority Scheduling',
            'rr': 'Round Robin (RR)',
            'srtf': 'Shortest Remaining Time First (SRTF)'
        };

        document.getElementById('bestAlgorithmCard').style.display = 'block';
        document.getElementById('bestAlgorithmName').textContent = algorithmNames[bestAlgorithm.algorithm];
        document.getElementById('bestAlgorithmScore').textContent = `${bestAlgorithm.overallScore}/100`;

        // Update comparison charts
        this.updateComparisonCharts();

        // Update comparison table
        const tbody = document.querySelector('#comparisonTable tbody');
        tbody.innerHTML = '';

        this.algorithmComparisons
            .sort((a, b) => b.overallScore - a.overallScore)
            .forEach(comp => {
                const row = tbody.insertRow();
                const isBest = comp === bestAlgorithm;
                
                if (isBest) {
                    row.style.background = 'hsla(142, 76%, 36%, 0.1)';
                }
                
                const scoreClass = comp.overallScore >= 90 ? 'excellent' : 
                                  comp.overallScore >= 80 ? 'good' : 
                                  comp.overallScore >= 70 ? 'average' : 'poor';
                
                row.innerHTML = `
                    <td>${algorithmNames[comp.algorithm] || comp.algorithm.toUpperCase()}</td>
                    <td>${comp.avgWaitingTime.toFixed(2)} ms</td>
                    <td>${comp.avgTurnaroundTime.toFixed(2)} ms</td>
                    <td>${comp.avgResponseTime.toFixed(2)} ms</td>
                    <td>${comp.cpuUtilization.toFixed(0)}%</td>
                    <td>${comp.throughput.toFixed(2)}/s</td>
                    <td><span class="score-badge ${scoreClass}">${comp.overallScore}/100</span></td>
                `;
            });
    }

    updateComparisonCharts() {
        const chartsContainer = document.getElementById('comparisonCharts');
        
        const maxWaitingTime = Math.max(...this.algorithmComparisons.map(c => c.avgWaitingTime));
        const maxTurnaroundTime = Math.max(...this.algorithmComparisons.map(c => c.avgTurnaroundTime));
        const maxResponseTime = Math.max(...this.algorithmComparisons.map(c => c.avgResponseTime));

        const charts = [
            { 
                title: 'Average Waiting Time (ms)', 
                data: this.algorithmComparisons.map(c => ({ 
                    label: c.algorithm.toUpperCase(), 
                    value: c.avgWaitingTime,
                    percentage: maxWaitingTime > 0 ? (c.avgWaitingTime / maxWaitingTime) * 100 : 0
                })),
                color: 'hsl(217, 91%, 60%)'
            },
            { 
                title: 'Average Turnaround Time (ms)', 
                data: this.algorithmComparisons.map(c => ({ 
                    label: c.algorithm.toUpperCase(), 
                    value: c.avgTurnaroundTime,
                    percentage: maxTurnaroundTime > 0 ? (c.avgTurnaroundTime / maxTurnaroundTime) * 100 : 0
                })),
                color: 'hsl(142, 76%, 36%)'
            },
            { 
                title: 'Average Response Time (ms)', 
                data: this.algorithmComparisons.map(c => ({ 
                    label: c.algorithm.toUpperCase(), 
                    value: c.avgResponseTime,
                    percentage: maxResponseTime > 0 ? (c.avgResponseTime / maxResponseTime) * 100 : 0
                })),
                color: 'hsl(263, 70%, 50%)'
            },
            { 
                title: 'CPU Utilization (%)', 
                data: this.algorithmComparisons.map(c => ({ 
                    label: c.algorithm.toUpperCase(), 
                    value: c.cpuUtilization,
                    percentage: c.cpuUtilization
                })),
                color: 'hsl(48, 96%, 53%)'
            }
        ];

        let html = '<div class="charts-grid">';
        
        charts.forEach(chart => {
            html += `
                <div class="chart-section">
                    <h4 class="chart-title">${chart.title}</h4>
                    <div class="chart-bars">
            `;
            
            chart.data.forEach(item => {
                html += `
                    <div class="chart-bar">
                        <div class="chart-bar-label">${item.label}</div>
                        <div class="chart-bar-container">
                            <div class="chart-bar-fill" 
                                 style="width: ${item.percentage}%; background: ${chart.color};"></div>
                        </div>
                        <div class="chart-bar-value">${item.value.toFixed(1)}</div>
                    </div>
                `;
            });
            
            html += '</div></div>';
        });
        
        html += '</div>';
        chartsContainer.innerHTML = html;
    }

    updateQueue() {
        // This would be more complex in a real step-by-step simulation
        // For now, just show process states based on results
        
        const readyQueue = document.getElementById('readyQueue');
        const runningCompleted = document.getElementById('runningCompleted');
        
        if (!this.results) {
            readyQueue.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-list"></i>
                    <p>No processes in queue</p>
                </div>
            `;
            runningCompleted.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-tasks"></i>
                    <p>No running or completed processes</p>
                </div>
            `;
            return;
        }

        // For simplicity, all processes are considered completed once simulation finishes
        let readyHtml = '';
        let runningCompletedHtml = '';
        
        this.processes.forEach((process, index) => {
            const colorClass = `process-color-${index % 8}`;
            const processCard = `
                <div class="process-card completed">
                    <div class="process-card-header">
                        <div class="process-icon ${colorClass}">
                            ${process.processId}
                        </div>
                        <div class="process-info">
                            <h4>Process ${process.processId}</h4>
                            <div class="process-details">
                                Burst: ${process.burstTime}ms, Priority: ${process.priority}
                            </div>
                        </div>
                    </div>
                    <div class="process-status">Completed</div>
                </div>
            `;
            
            runningCompletedHtml += processCard;
        });

        readyQueue.innerHTML = readyHtml || `
            <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <p>All processes completed</p>
            </div>
        `;
        
        runningCompleted.innerHTML = runningCompletedHtml || `
            <div class="empty-state">
                <i class="fas fa-tasks"></i>
                <p>No running or completed processes</p>
            </div>
        `;

        // Update timeline
        this.updateTimeline();
    }

    updateTimeline() {
        const timeline = document.getElementById('processTimeline');
        
        if (!this.results) {
            timeline.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clock"></i>
                    <p>Run a simulation to see the process timeline</p>
                </div>
            `;
            return;
        }

        const events = [];
        
        // Process arrivals
        this.processes.forEach(process => {
            events.push({
                time: process.arrivalTime,
                type: 'arrival',
                processId: process.processId,
                description: `Process ${process.processId} arrived`,
                details: `Added to ready queue, burst time: ${process.burstTime}ms`
            });
        });
        
        // Process executions
        this.results.executions.forEach(exec => {
            events.push({
                time: exec.startTime,
                type: 'start',
                processId: exec.processId,
                description: `Process ${exec.processId} started execution`,
                details: `Execution time: ${exec.endTime - exec.startTime}ms`
            });
            
            const processMetric = this.results.processMetrics.find(m => m.processId === exec.processId);
            events.push({
                time: exec.endTime,
                type: 'complete',
                processId: exec.processId,
                description: `Process ${exec.processId} completed`,
                details: `Turnaround time: ${processMetric && !isNaN(processMetric.turnaroundTime) ? processMetric.turnaroundTime.toFixed(2) : 'N/A'}ms`
            });
        });
        
        const sortedEvents = events.sort((a, b) => a.time - b.time || (a.type === 'complete' ? 1 : -1)); // Sort by time, then completions last
        
        let html = '';
        sortedEvents.forEach(event => {
            html += `
                <div class="timeline-event">
                    <div class="timeline-time">T=${event.time}</div>
                    <div class="timeline-dot ${event.type}"></div>
                    <div class="timeline-content">
                        <div class="timeline-title">${event.description}</div>
                        <div class="timeline-description">${event.details}</div>
                    </div>
                </div>
            `;
        });
        
        timeline.innerHTML = html || `
            <div class="empty-state">
                <i class="fas fa-clock"></i>
                <p>No timeline events available</p>
            </div>
        `;
    }

    updateSimulationStatus() {
        const status = this.isRunning ? 'Running' : this.results ? 'Completed' : 'Ready';
        const completedCount = this.results ? this.processes.filter(p => {
            const execs = this.results.executions.filter(e => e.processId === p.processId);
            return execs.length > 0 && Math.max(...execs.map(e => e.endTime)) <= this.currentTime;
        }).length : 0;
        
        document.getElementById('simulationStatus').textContent = status;
        document.getElementById('simulationStatus').className = `status-badge ${status.toLowerCase()}`;
        document.getElementById('currentTime').textContent = this.currentTime;
        document.getElementById('completedCount').textContent = `${completedCount}/${this.processes.length}`;
        
        // Update current process info (simplified - needs refinement for true step-by-step)
        let currentlyExecutingProcessId = 'None';
        let remainingTime = '0';
        let currentPriority = 'N/A';

        if (this.isRunning && this.results && this.results.executions.length > 0) {
            // This part is tricky for continuous display without a true step simulation loop
            // For now, it will show the first process or generally reflect "running"
            // A more robust solution would track `this.currentProcess` actively
        } else if (this.results && this.results.executions.length > 0) {
             // If simulation completed, show metrics from the last process or "N/A"
             const lastExecution = this.results.executions[this.results.executions.length - 1];
             currentlyExecutingProcessId = lastExecution.processId;
             // Remaining time is 0 for completed processes
             remainingTime = '0'; 
             const process = this.processes.find(p => p.processId === lastExecution.processId);
             currentPriority = process ? process.priority : 'N/A';
        }


        document.getElementById('currentProcessId').textContent = currentlyExecutingProcessId;
        document.getElementById('remainingTime').textContent = remainingTime;
        document.getElementById('currentPriority').textContent = currentPriority;
    }

    exportResults() {
        if (!this.results) {
            this.showNotification('No results to export. Please run a simulation first.', 'error');
            return;
        }

        const exportData = {
            algorithm: this.currentAlgorithm,
            timeQuantum: this.currentAlgorithm === 'rr' ? this.timeQuantum : null,
            processes: this.processes,
            results: this.results,
            comparisons: this.algorithmComparisons,
            timestamp: new Date().toISOString()
        };

        this.downloadJSON(exportData, `cpu-scheduling-results-${this.currentAlgorithm}-${Date.now()}.json`);
        this.showNotification('Results exported successfully', 'success');
    }

    exportComparison() {
        if (this.algorithmComparisons.length === 0) {
            this.showNotification('No comparison data to export. Please run a simulation first.', 'error');
            return;
        }

        const exportData = {
            processes: this.processes,
            comparisons: this.algorithmComparisons,
            timestamp: new Date().toISOString()
        };

        this.downloadJSON(exportData, `algorithm-comparison-${Date.now()}.json`);
        this.showNotification('Comparison data exported successfully', 'success');
    }

    downloadJSON(data, filename) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    showNotification(message, type = 'info') {
        const container = document.getElementById('notifications');
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        container.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CPUScheduler();
});

// Add some CSS for score badges
const style = document.createElement('style');
style.textContent = `
    .score-badge {
        padding: 0.25rem 0.75rem;
        border-radius: 9999px;
        font-size: 0.75rem;
        font-weight: 600;
    }
    
    .score-badge.excellent {
        background: hsla(142, 76%, 36%, 0.2);
        color: hsl(142, 76%, 36%);
    }
    
    .score-badge.good {
        background: hsla(217, 91%, 60%, 0.2);
        color: hsl(217, 91%, 60%);
    }
    
    .score-badge.average {
        background: hsla(48, 96%, 53%, 0.2);
        color: hsl(48, 96%, 53%);
    }
    
    .score-badge.poor {
        background: hsla(0, 84%, 60%, 0.2);
        color: hsl(0, 84%, 60%);
    }
    
    .drag-over {
        transform: scale(1.05);
        border-color: var(--accent) !important;
        box-shadow: 0 0 30px hsla(142, 76%, 36%, 0.5) !important;
    }
`;
document.head.appendChild(style);