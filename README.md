# CPU Scheduling Simulator

A powerful, interactive web-based CPU scheduling algorithm simulator and analyzer built with pure JavaScript. Visualize and compare different CPU scheduling algorithms with real-time Gantt charts, detailed metrics, and performance analysis.

## Features

### 🎯 Core Functionality
- **Multiple Scheduling Algorithms**: FCFS, SJF, Priority, Round Robin (RR), and SRTF
- **Interactive Visualization**: Real-time Gantt charts showing process execution
- **Flexible Process Input**: 
  - Manual entry of processes with arrival time, burst time, and priority
  - File upload support for multiple formats (CSV, JSON, TXT, Python, spreadsheets, PDFs, documents, images, videos)
  - Smart file parsing with intelligent process generation
- **Comprehensive Metrics**: Average waiting time, turnaround time, response time, CPU utilization, and throughput
- **Algorithm Comparison**: Compare all scheduling algorithms side-by-side with performance charts
- **Process Queue Visualization**: View ready queue, running, and completed processes
- **Timeline Events**: Track process arrivals, starts, and completions

### 🎨 Design Features
- Modern glassmorphism UI with neon effects
- Floating particle background animations
- Responsive design (desktop and tablet compatible)
- Dark theme with gradient accents
- Smooth transitions and animations
- Tooltip support for algorithm information
- Real-time notifications

### 📊 Analysis Tools
- Performance comparison charts (waiting time, turnaround time, response time, CPU utilization)
- Best algorithm recommendation with scoring
- Detailed process metrics table
- Export results as JSON
- Individual and comparison data export

## Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- No server or build tools required

### Installation

1. Clone or download this repository
2. Extract the files to your desired location
3. Open `index.html` in your web browser
4. Start scheduling!

```bash
# Simply open the file in a browser
# No installation needed - pure HTML/CSS/JavaScript
```

## Usage

### Adding Processes

#### Manual Entry
1. Enter Process ID (e.g., P1, P2)
2. Specify Arrival Time (when the process arrives in the queue)
3. Enter Burst Time (CPU time needed)
4. Set Priority (for Priority Scheduling, lower numbers = higher priority)
5. Click "Add Process"

#### File Upload
1. Click the upload zone or drag & drop a file
2. Supported formats:
   - **Data**: CSV, JSON, TXT
   - **Spreadsheets**: XLSX, XLS
   - **Code**: Python (.py)
   - **Documents**: PDF, DOCX
   - **Media**: JPG, PNG, MP4, AVI, MOV

The simulator intelligently parses files and generates process data:
- **CSV/JSON/TXT**: Direct process parsing with headers (processId, arrivalTime, burstTime, priority)
- **Python**: Analyzes functions, classes, and loops to generate processes
- **Spreadsheets/PDFs/Documents**: Size-based process generation
- **Images/Videos**: Multi-stage processing (load, decode, process, render/encode)

### Running Simulations

1. **Select Algorithm**: Choose from FCFS, SJF, Priority, Round Robin, or SRTF
2. **Time Quantum** (Round Robin only): Set the time slice for context switching
3. **Run Simulation**: Click "Run" to execute and see results
4. **Adjust Speed**: Use the speed slider to control animation speed
5. **Reset**: Clear simulation and start over

### Viewing Results

#### Visualization Tab
- Gantt chart showing process execution timeline
- Color-coded process bars
- Current time indicator
- Process execution sequence

#### Metrics Tab
- Average waiting time
- Average turnaround time
- Average response time
- CPU utilization percentage
- Throughput calculation
- Individual process metrics table

#### Comparison Tab
- Side-by-side algorithm comparison
- Performance scores
- Best algorithm recommendation
- Comparative bar charts
- Comprehensive comparison table

#### Queue Tab
- Ready queue status
- Process states (completed)
- Timeline of events
- Real-time process tracking

### Exporting Data
- **Export Results**: Download current simulation as JSON
- **Export Comparison**: Download algorithm comparison data as JSON

## Algorithms Explained

### FCFS (First Come First Serve)
- **Type**: Non-preemptive
- **Best for**: Simple, predictable workloads
- **Characteristic**: Processes execute in arrival order
- **Weakness**: Long average waiting time with varying burst times

### SJF (Shortest Job First)
- **Type**: Non-preemptive
- **Best for**: Minimizing average waiting time
- **Characteristic**: Shortest burst time executes first
- **Weakness**: Starvation risk for long processes

### Priority Scheduling
- **Type**: Non-preemptive
- **Best for**: Differentiated workload importance
- **Characteristic**: Lower priority number executes first
- **Weakness**: Starvation and priority inversion

### Round Robin (RR)
- **Type**: Preemptive
- **Best for**: Time-sharing and fairness
- **Characteristic**: Fixed time quantum rotation
- **Weakness**: High context-switching overhead
- **Configurable**: Time quantum parameter

### SRTF (Shortest Remaining Time First)
- **Type**: Preemptive
- **Best for**: Optimal average waiting time
- **Characteristic**: Preempts for shorter remaining time
- **Complexity**: Higher overhead but better metrics
- **Challenge**: Requires advance knowledge of burst times

## Project Structure

```
cpu-scheduling-simulator/
├── index.html        # Main HTML structure
├── scheduler.js      # Core scheduling logic and DOM management
├── styles.css        # Styling and animations
└── README.md        # This file
```

### Key Components

#### scheduler.js
- `CPUScheduler` class: Main controller
- Algorithm implementations: `runFCFS()`, `runSJF()`, `runPriority()`, `runRoundRobin()`, `runSRTF()`
- File parsing: Multi-format file handler
- Display updates: UI rendering methods
- Data export: JSON export functionality

#### styles.css
- CSS variables for consistent theming
- Glass morphism effects
- Responsive grid layouts
- Animation keyframes
- Process color schemes

#### index.html
- Semantic HTML structure
- Sidebar with controls
- Main content with tabs
- Form inputs and buttons
- Notification system

## Technical Details

### Technologies
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **No Dependencies**: Pure vanilla JavaScript
- **Icons**: Font Awesome 6.4.0 (CDN)
- **No Build Tools**: Runs directly in browser

### Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Performance Considerations
- Efficient DOM manipulation with batch updates
- Optimized animation with CSS transitions
- Large file support (up to 5MB)
- Responsive design prevents layout thrashing

## Metrics Explanation

### Average Waiting Time
- **Formula**: Sum of (Completion Time - Arrival Time - Burst Time) / Number of Processes
- **Lower is Better**: Represents average time processes wait in queue

### Average Turnaround Time
- **Formula**: Sum of (Completion Time - Arrival Time) / Number of Processes
- **Lower is Better**: Total time from arrival to completion

### Average Response Time
- **Formula**: Sum of (First Start Time - Arrival Time) / Number of Processes
- **Lower is Better**: Time until process first runs

### CPU Utilization
- **Formula**: (Total Burst Time / Total Timeline) × 100%
- **Higher is Better**: Percentage of CPU actively executing processes

### Throughput
- **Formula**: Number of Processes Completed / Total Time
- **Higher is Better**: Processes completed per unit time

## Scoring System

Algorithms are scored based on:
- **Waiting Time Score**: Lower waiting time = higher score
- **Turnaround Time Score**: Lower turnaround time = higher score
- **Response Time Score**: Lower response time = higher score
- **Overall Score**: Weighted average of all metrics

## Known Limitations

- Step-by-step simulation feature coming soon
- Real-time dynamic process arrival not yet implemented
- Multi-processor scheduling not supported
- Priority and burst time must be known in advance

## Future Enhancements

- [ ] Step-by-step execution with pause/resume
- [ ] Process arrival during simulation
- [ ] Multi-level queue scheduling
- [ ] Multi-processor support
- [ ] Process state transitions visualization
- [ ] Custom algorithm support
- [ ] Preemption point visualization
- [ ] Context switch cost simulation

## Contributing

Feel free to:
- Report bugs and issues
- Suggest new features
- Optimize performance
- Improve documentation
- Add new scheduling algorithms

## License

This project is open source and available for educational and commercial use.

## Support

For questions, issues, or suggestions:
1. Check existing documentation
2. Review algorithm implementations in `scheduler.js`
3. Inspect console for error messages
4. Test with sample data files

## Educational Resources

### Understanding CPU Scheduling
- **Process States**: Ready, Running, Waiting, Completed
- **Context Switch**: CPU switching between processes
- **Time Quantum**: Time slice in preemptive algorithms
- **Burst Time**: Time process needs CPU

### Visualization Tips
- Watch the Gantt chart to understand execution order
- Compare metrics across algorithms
- Try different time quantums for Round Robin
- Experiment with priority values

## Changelog

### Version 1.0.0 (Initial Release)
- Core scheduling algorithms
- Multi-format file support
- Real-time visualization
- Algorithm comparison
- Metrics calculation
- Export functionality

---

**Built with ❤️ for OS students and scheduling enthusiasts**

Last Updated: November 2025
