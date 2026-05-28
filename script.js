/**
 * Dijkstra's Pathfinding Visualizer - Application Core
 * Implements Custom Binary Min-Heap Priority Queue & Pathfinding Algorithms
 * Author: Manavi K A
 */

/* ==========================================================================
   1. DATA STRUCTURES - Custom Binary Min-Heap Priority Queue
   ========================================================================== */

/**
 * A Min-Heap representation of a Priority Queue.
 * Optimized for O(log N) insertions and extractions of minimum elements.
 * Critical for standard Dijkstra's O((V + E) log V) performance.
 */
class Element {
    constructor(node, distance) {
        this.node = node;       // Node coordinates / reference
        this.distance = distance; // Node's current tentative distance
    }
}

class MinHeap {
    constructor() {
        this.heap = [];
    }

    /**
     * Get the size of the heap.
     */
    size() {
        return this.heap.length;
    }

    /**
     * Check if the heap is empty.
     */
    isEmpty() {
        return this.heap.length === 0;
    }

    /**
     * Insert a node into the priority queue.
     * Complexity: O(log N)
     */
    insert(node, distance) {
        const element = new Element(node, distance);
        this.heap.push(element);
        this.heapifyUp(this.heap.length - 1);
    }

    /**
     * Extract the element with the minimum distance.
     * Complexity: O(log N)
     */
    extractMin() {
        if (this.isEmpty()) return null;
        if (this.heap.length === 1) return this.heap.pop();

        const min = this.heap[0];
        this.heap[0] = this.heap.pop();
        this.heapifyDown(0);
        return min;
    }

    /**
     * Bubble up the element at the given index to restore heap properties.
     */
    heapifyUp(index) {
        let currentIndex = index;
        while (currentIndex > 0) {
            const parentIndex = Math.floor((currentIndex - 1) / 2);
            if (this.heap[currentIndex].distance >= this.heap[parentIndex].distance) {
                break;
            }
            this.swap(currentIndex, parentIndex);
            currentIndex = parentIndex;
        }
    }

    /**
     * Bubble down the element at the given index to restore heap properties.
     */
    heapifyDown(index) {
        let currentIndex = index;
        const length = this.heap.length;

        while (true) {
            let leftChildIndex = 2 * currentIndex + 1;
            let rightChildIndex = 2 * currentIndex + 2;
            let smallestIndex = currentIndex;

            if (leftChildIndex < length && this.heap[leftChildIndex].distance < this.heap[smallestIndex].distance) {
                smallestIndex = leftChildIndex;
            }

            if (rightChildIndex < length && this.heap[rightChildIndex].distance < this.heap[smallestIndex].distance) {
                smallestIndex = rightChildIndex;
            }

            if (smallestIndex === currentIndex) break;

            this.swap(currentIndex, smallestIndex);
            currentIndex = smallestIndex;
        }
    }

    /**
     * Swap two items in the heap.
     */
    swap(i, j) {
        const temp = this.heap[i];
        this.heap[i] = this.heap[j];
        this.heap[j] = temp;
    }
}


/* ==========================================================================
   2. DATA STRUCTURES - Adjacency List Graph Representation
   ========================================================================== */

/**
 * Edge model for custom Graph Adjacency List
 */
class Edge {
    constructor(destination, weight) {
        this.destination = destination; // Node ID string like "r-c"
        this.weight = weight;
    }
}

/**
 * Graph Adjacency List class modeled directly from the Python DSA exam project
 */
class Graph {
    constructor() {
        this.adjList = new Map(); // Maps ID string "r-c" -> array of Edge objects
    }

    addVertex(vertexId) {
        if (!this.adjList.has(vertexId)) {
            this.adjList.set(vertexId, []);
        }
    }

    addEdge(sourceId, destinationId, weight) {
        this.addVertex(sourceId);
        this.addVertex(destinationId);
        this.adjList.get(sourceId).push(new Edge(destinationId, weight));
    }

    getNeighbors(vertexId) {
        return this.adjList.get(vertexId) || [];
    }
}

/* ==========================================================================
   3. GRID MANAGEMENT & APPLICATION PARAMETERS
   ========================================================================== */

const ROWS = 22;
const COLS = 48;

// Initial Start and Target coordinates
let START_NODE_ROW = 10;
let START_NODE_COL = 10;
let TARGET_NODE_ROW = 10;
let TARGET_NODE_COL = 38;

// Node Type weights
const WEIGHT_EMPTY = 1;
const WEIGHT_WALL = Infinity;
const WEIGHT_SWAMP = 5;

// State Variables
let gridState = []; // 2D array storing Node models
let isDrawing = false;
let currentBrush = 'wall'; // 'wall', 'weight', 'start', 'target'
let activeDrag = null; // null, 'start', or 'target'
let drawMode = null; // 'draw' or 'erase' for smart click-and-drag drawing
let isVisualizing = false;
let activeGraph = null; // constructed graph

// Speed Settings Mapping (Delay in milliseconds)
const SPEED_DELAYS = {
    1: 80,  // Slow
    2: 30,  // Medium
    3: 8,   // Fast
    0: 0    // Instant
};
let currentSpeedDelay = SPEED_DELAYS[3]; // Default: Fast

// DOM Elements
const gridBoard = document.getElementById('grid');
const speedSlider = document.getElementById('speed-slider');
const speedDisplay = document.getElementById('speed-display');

const btnBrushStart = document.getElementById('btn-brush-start');
const btnBrushTarget = document.getElementById('btn-brush-target');
const btnBrushWall = document.getElementById('btn-brush-wall');
const btnBrushWeight = document.getElementById('btn-brush-weight');

const btnGenRandom = document.getElementById('btn-gen-random');
const btnGenRecursive = document.getElementById('btn-gen-recursive');
const wallDensitySlider = document.getElementById('wall-density-slider');
const densityDisplay = document.getElementById('density-display');

const btnSaveSlot1 = document.getElementById('btn-save-slot-1');
const btnLoadSlot1 = document.getElementById('btn-load-slot-1');
const btnSaveSlot2 = document.getElementById('btn-save-slot-2');
const btnLoadSlot2 = document.getElementById('btn-load-slot-2');

const btnClearAll = document.getElementById('btn-clear-all');
const btnClearPathOnly = document.getElementById('btn-clear-path-only');
const btnClearWallsOnly = document.getElementById('btn-clear-walls-only');
const btnClearWeightsOnly = document.getElementById('btn-clear-weights-only');

const btnVisualize = document.getElementById('btn-visualize');

// Stat Display Elements
const statPathLength = document.getElementById('stat-path-length');
const statVisitedNodes = document.getElementById('stat-visited-nodes');
const statTime = document.getElementById('stat-time');


/* ==========================================================================
   4. INITIALIZATION
   ========================================================================== */

/**
 * Node Data Model constructor.
 */
class Node {
    constructor(row, col) {
        this.row = row;
        this.col = col;
        this.isStart = (row === START_NODE_ROW && col === START_NODE_COL);
        this.isTarget = (row === TARGET_NODE_ROW && col === TARGET_NODE_COL);
        this.weight = WEIGHT_EMPTY; // 1 = Empty, Infinity = Wall, 5 = Swamp/Weight
        this.distance = Infinity;
        this.isVisited = false;
        this.parent = null;
    }
}

/**
 * Build the grid in both state arrays and the DOM canvas.
 */
function createGrid() {
    gridBoard.innerHTML = '';
    gridState = [];
    
    // Style grid columns dynamically
    gridBoard.style.gridTemplateColumns = `repeat(${COLS}, 25px)`;
    gridBoard.style.gridTemplateRows = `repeat(${ROWS}, 25px)`;

    for (let r = 0; r < ROWS; r++) {
        const currentRow = [];
        for (let c = 0; c < COLS; c++) {
            const node = new Node(r, c);
            currentRow.push(node);
            
            // Create DOM element for node
            const nodeElement = document.createElement('div');
            nodeElement.id = `node-${r}-${c}`;
            nodeElement.className = 'node';
            
            if (node.isStart) {
                nodeElement.classList.add('start');
                nodeElement.innerText = 'S';
            } else if (node.isTarget) {
                nodeElement.classList.add('target');
                nodeElement.innerText = 'T';
            }
            
            // Add Mouse Event Listeners for interactive drawing and dragging
            nodeElement.addEventListener('mousedown', (e) => handleMouseDown(node, e));
            nodeElement.addEventListener('mouseenter', () => handleMouseEnter(node));
            nodeElement.addEventListener('mouseup', () => handleMouseUp());
            
            gridBoard.appendChild(nodeElement);
        }
        gridState.push(currentRow);
    }
    renderLiveGraphConsole();
}

/* ==========================================================================
   5. USER INTERACTIVE HANDLERS (DRAW / DRAG / PLACE)
   ========================================================================== */

function handleMouseDown(node, event) {
    if (isVisualizing) return;
    isDrawing = true;
    
    if (currentBrush === 'start') {
        if (!node.isTarget) {
            moveEndpoint('start', node);
            renderLiveGraphConsole();
        }
    } else if (currentBrush === 'target') {
        if (!node.isStart) {
            moveEndpoint('target', node);
            renderLiveGraphConsole();
        }
    } else {
        if (node.isStart) {
            activeDrag = 'start';
        } else if (node.isTarget) {
            activeDrag = 'target';
        } else {
            // Determine smart drawMode
            if (currentBrush === 'wall') {
                drawMode = (node.weight === Infinity) ? 'erase' : 'draw';
            } else if (currentBrush === 'weight') {
                drawMode = (node.weight === WEIGHT_SWAMP) ? 'erase' : 'draw';
            }
            modifyNode(node);
        }
    }
}

function handleMouseEnter(node) {
    if (isVisualizing || !isDrawing) return;
    
    if (activeDrag === 'start') {
        if (!node.isTarget && node.weight !== Infinity) {
            moveEndpoint('start', node);
            renderLiveGraphConsole();
        }
    } else if (activeDrag === 'target') {
        if (!node.isStart && node.weight !== Infinity) {
            moveEndpoint('target', node);
            renderLiveGraphConsole();
        }
    } else {
        modifyNode(node);
    }
}

function handleMouseUp() {
    isDrawing = false;
    activeDrag = null;
    drawMode = null; // reset smart drawMode
}

// Stop drawing if mouse goes out of grid
document.body.addEventListener('mouseup', () => {
    isDrawing = false;
    activeDrag = null;
    drawMode = null; // reset smart drawMode
});

/**
 * Reposition start/end nodes on drag or brush click.
 */
function moveEndpoint(type, targetNode) {
    const r = targetNode.row;
    const c = targetNode.col;
    
    if (type === 'start') {
        // Remove old start node flag
        const oldStart = gridState[START_NODE_ROW][START_NODE_COL];
        oldStart.isStart = false;
        const oldStartEl = document.getElementById(`node-${START_NODE_ROW}-${START_NODE_COL}`);
        oldStartEl.className = 'node';
        oldStartEl.innerText = '';
        
        // Setup new start node
        START_NODE_ROW = r;
        START_NODE_COL = c;
        targetNode.isStart = true;
        targetNode.weight = WEIGHT_EMPTY; // reset weight if start placed there
        const newStartEl = document.getElementById(`node-${r}-${c}`);
        newStartEl.className = 'node start';
        newStartEl.innerText = 'S';
    } else {
        // Remove old target node flag
        const oldTarget = gridState[TARGET_NODE_ROW][TARGET_NODE_COL];
        oldTarget.isTarget = false;
        const oldTargetEl = document.getElementById(`node-${TARGET_NODE_ROW}-${TARGET_NODE_COL}`);
        oldTargetEl.className = 'node';
        oldTargetEl.innerText = '';
        
        // Setup new target node
        TARGET_NODE_ROW = r;
        TARGET_NODE_COL = c;
        targetNode.isTarget = true;
        targetNode.weight = WEIGHT_EMPTY; // reset weight if target placed there
        const newTargetEl = document.getElementById(`node-${r}-${c}`);
        newTargetEl.className = 'node target';
        newTargetEl.innerText = 'T';
    }
}

/**
 * Smart toggle cells between wall, swamp, or empty depending on active brush & drawMode.
 */
function modifyNode(node) {
    if (node.isStart || node.isTarget) return;

    const el = document.getElementById(`node-${node.row}-${node.col}`);

    if (currentBrush === 'wall') {
        if (drawMode === 'erase') {
            node.weight = WEIGHT_EMPTY;
            el.classList.remove('wall');
        } else if (drawMode === 'draw') {
            node.weight = Infinity;
            el.classList.remove('weight');
            el.innerHTML = '';
            el.classList.add('wall');
        } else {
            // fallback toggle
            if (node.weight === Infinity) {
                node.weight = WEIGHT_EMPTY;
                el.classList.remove('wall');
            } else {
                node.weight = Infinity;
                el.classList.remove('weight');
                el.innerHTML = '';
                el.classList.add('wall');
            }
        }
    } else if (currentBrush === 'weight') {
        if (drawMode === 'erase') {
            node.weight = WEIGHT_EMPTY;
            el.classList.remove('weight');
            el.innerHTML = '';
        } else if (drawMode === 'draw') {
            node.weight = WEIGHT_SWAMP;
            el.classList.remove('wall');
            el.classList.add('weight');
            el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`;
        } else {
            // fallback toggle
            if (node.weight === WEIGHT_SWAMP) {
                node.weight = WEIGHT_EMPTY;
                el.classList.remove('weight');
                el.innerHTML = '';
            } else {
                node.weight = WEIGHT_SWAMP;
                el.classList.remove('wall');
                el.classList.add('weight');
                el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`;
            }
        }
    }
    renderLiveGraphConsole();
}


/* ==========================================================================
   6. GRAPH DSA REBUILD & LIVE CONSOLE RENDERER
   ========================================================================== */

/**
 * Constructs a pure Adjacency List Graph representation from gridState
 */
function rebuildGraph() {
    activeGraph = new Graph();
    let verticesCount = 0;
    let edgesCount = 0;

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const node = gridState[r][c];
            if (node.weight === Infinity) continue; // Walls aren't vertices in our graph
            
            const nodeId = `${r}-${c}`;
            activeGraph.addVertex(nodeId);
            verticesCount++;

            const neighbors = [];
            if (r > 0) neighbors.push(gridState[r - 1][c]);       // Up
            if (r < ROWS - 1) neighbors.push(gridState[r + 1][c]); // Down
            if (c > 0) neighbors.push(gridState[r][c - 1]);       // Left
            if (c < COLS - 1) neighbors.push(gridState[r][c + 1]); // Right

            for (const neighbor of neighbors) {
                if (neighbor.weight === Infinity) continue; // Ignore walls
                const neighborId = `${neighbor.row}-${neighbor.col}`;
                activeGraph.addEdge(nodeId, neighborId, neighbor.weight);
                edgesCount++;
            }
        }
    }
    return { verticesCount, edgesCount };
}

/**
 * Renders the terminal console view of the Adjacency List dynamically
 */
function renderLiveGraphConsole() {
    const consoleContainer = document.getElementById('live-graph-console');
    if (!consoleContainer) return;

    const { verticesCount, edgesCount } = rebuildGraph();

    let html = `<div class="console-summary">
        <div><strong>Vertices (V):</strong> <span class="highlight">${verticesCount}</span></div>
        <div><strong>Edges (E):</strong> <span class="highlight">${edgesCount}</span></div>
    </div>`;

    html += `<div class="console-list">`;
    
    const nodesToShow = [];
    nodesToShow.push({ label: 'Start (S) Node', r: START_NODE_ROW, c: START_NODE_COL });
    nodesToShow.push({ label: 'Target (T) Node', r: TARGET_NODE_ROW, c: TARGET_NODE_COL });

    // Find up to two prominent unblocked neighbors around the Start node to show
    let count = 0;
    const startNeighbors = [];
    if (START_NODE_ROW > 0) startNeighbors.push(gridState[START_NODE_ROW - 1][START_NODE_COL]);
    if (START_NODE_ROW < ROWS - 1) startNeighbors.push(gridState[START_NODE_ROW + 1][START_NODE_COL]);
    if (START_NODE_COL > 0) startNeighbors.push(gridState[START_NODE_ROW][START_NODE_COL - 1]);
    if (START_NODE_COL < COLS - 1) startNeighbors.push(gridState[START_NODE_ROW][START_NODE_COL + 1]);

    for (const n of startNeighbors) {
        if (n.weight !== Infinity && count < 2) {
            nodesToShow.push({ label: `Node (${n.row},${n.col})`, r: n.row, c: n.col });
            count++;
        }
    }

    for (const item of nodesToShow) {
        const nodeId = `${item.r}-${item.c}`;
        const neighbors = activeGraph.getNeighbors(nodeId);
        
        let neighborsStr = neighbors.map(edge => {
            const [nr, nc] = edge.destination.split('-').map(Number);
            return `<span class="edge-dest">${nr},${nc}</span>(wt:<span class="edge-weight">${edge.weight}</span>)`;
        }).join(', ');

        if (!neighborsStr) neighborsStr = `<span class="muted">No outbound edges</span>`;

        html += `<div class="console-line">
            <span class="node-id">${item.label}</span>
            <span class="arrow">&rarr;</span>
            <span class="neighbors">[ ${neighborsStr} ]</span>
        </div>`;
    }

    html += `</div>`;
    consoleContainer.innerHTML = html;
}


/* ==========================================================================
   7. DIJKSTRA'S SHORTEST PATH ALGORITHM (DSA GRAPH COMPLIANT)
   ========================================================================== */

/**
 * Execute Dijkstra's Algorithm strictly using our custom Graph adjacency list.
 */
function computeDijkstra() {
    const startTime = performance.now();
    
    // Priority Queue
    const priorityQueue = new MinHeap();
    const visitedNodesInOrder = [];
    
    // Reset path search metrics for all nodes in the state
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const node = gridState[r][c];
            node.distance = Infinity;
            node.isVisited = false;
            node.parent = null;
        }
    }
    
    // Rebuild the Graph object to ensure absolute sync with manual changes
    rebuildGraph();
    
    // Initialize source node
    const startNode = gridState[START_NODE_ROW][START_NODE_COL];
    startNode.distance = 0;
    priorityQueue.insert(startNode, 0);

    while (!priorityQueue.isEmpty()) {
        // Extract node with minimum tentative distance
        const currentElement = priorityQueue.extractMin();
        const currentNode = currentElement.node;
        
        // If distance is infinity, the target is unreachable
        if (currentNode.distance === Infinity) break;
        
        // Skip if already visited
        if (currentNode.isVisited) continue;
        
        currentNode.isVisited = true;
        
        // Track visited nodes for visualizer timeline
        if (!currentNode.isStart && !currentNode.isTarget) {
            visitedNodesInOrder.push(currentNode);
        }
        
        // If we reached the target, terminate early
        if (currentNode.isTarget) break;
        
        // Relax neighboring edges using the Graph Adjacency List!
        const neighborsData = activeGraph.getNeighbors(`${currentNode.row}-${currentNode.col}`);
        for (const edge of neighborsData) {
            const [nr, nc] = edge.destination.split('-').map(Number);
            const neighborNode = gridState[nr][nc];
            
            const newDistance = currentNode.distance + edge.weight;
            if (newDistance < neighborNode.distance) {
                neighborNode.distance = newDistance;
                neighborNode.parent = currentNode;
                priorityQueue.insert(neighborNode, neighborNode.distance);
            }
        }
    }

    const endTime = performance.now();
    const executionTimeMs = (endTime - startTime).toFixed(2);

    // Reconstruct shortest path backwards from target
    const shortestPath = [];
    let current = gridState[TARGET_NODE_ROW][TARGET_NODE_COL].parent;
    while (current !== null && !current.isStart) {
        shortestPath.unshift(current);
        current = current.parent;
    }
    
    const targetNode = gridState[TARGET_NODE_ROW][TARGET_NODE_COL];
    const pathFound = targetNode.distance !== Infinity;

    return {
        visitedNodes: visitedNodesInOrder,
        shortestPath: shortestPath,
        pathWeight: pathFound ? targetNode.distance : 0,
        executionTime: executionTimeMs,
        pathFound: pathFound
    };
}


/* ==========================================================================
   8. VISUALIZATION PIPELINE (ANIMATED PROGRESSION)
   ========================================================================== */

/**
 * Controls the animation speed and timeline displays.
 */
async function runVisualizer() {
    if (isVisualizing) return;
    
    isVisualizing = true;
    toggleControls(true);
    clearVisualPath(); // Wipe past search results
    
    // Compute Dijkstra outputs
    const result = computeDijkstra();
    const { visitedNodes, shortestPath, pathWeight, executionTime, pathFound } = result;
    
    // Instant Mode bypasses delays
    if (currentSpeedDelay === 0) {
        visitedNodes.forEach(node => {
            const el = document.getElementById(`node-${node.row}-${node.col}`);
            el.classList.add('visited');
        });
        
        if (pathFound) {
            shortestPath.forEach(node => {
                const el = document.getElementById(`node-${node.row}-${node.col}`);
                el.classList.add('shortest-path');
            });
            updateStats(pathWeight, visitedNodes.length + 2, `${executionTime} ms`);
        } else {
            updateStats('Unreachable', visitedNodes.length + 2, `${executionTime} ms`);
        }
        
        isVisualizing = false;
        toggleControls(false);
        return;
    }
    
    // Animate Node Exploration (Wave progression)
    for (let i = 0; i < visitedNodes.length; i++) {
        const node = visitedNodes[i];
        const el = document.getElementById(`node-${node.row}-${node.col}`);
        el.classList.add('visited');
        
        // Increment explored stat counter on the fly
        updateStats('-', i + 1, `${executionTime} ms`);
        
        await new Promise(resolve => setTimeout(resolve, currentSpeedDelay));
    }
    
    // Animate Final Shortest Path
    if (pathFound) {
        for (let i = 0; i < shortestPath.length; i++) {
            const node = shortestPath[i];
            const el = document.getElementById(`node-${node.row}-${node.col}`);
            el.classList.add('shortest-path');
            await new Promise(resolve => setTimeout(resolve, 30)); // static ribbon reveal speed
        }
        updateStats(pathWeight, visitedNodes.length + 2, `${executionTime} ms`);
    } else {
        updateStats('Unreachable', visitedNodes.length + 2, `${executionTime} ms`);
        showUnreachableAlert();
    }
    
    isVisualizing = false;
    toggleControls(false);
}

/**
 * Set stats values on dashboard cards.
 */
function updateStats(weight, visited, time) {
    statPathLength.innerText = weight;
    statVisitedNodes.innerText = visited;
    statTime.innerText = time;
}

/**
 * Handle endpoint state alert.
 */
function showUnreachableAlert() {
    const statsContainer = document.querySelector('.stats-card');
    statsContainer.style.borderColor = 'var(--color-danger)';
    setTimeout(() => {
        statsContainer.style.borderColor = 'var(--border-color)';
    }, 2000);
}

/**
 * Disables buttons during execution.
 */
function toggleControls(disable) {
    btnVisualize.disabled = disable;
    btnClearAll.disabled = disable;
    btnClearPathOnly.disabled = disable;
    btnClearWallsOnly.disabled = disable;
    btnClearWeightsOnly.disabled = disable;
    btnGenRandom.disabled = disable;
    btnGenRecursive.disabled = disable;
    speedSlider.disabled = disable;
    wallDensitySlider.disabled = disable;
    
    btnBrushStart.disabled = disable;
    btnBrushTarget.disabled = disable;
    btnBrushWall.disabled = disable;
    btnBrushWeight.disabled = disable;
}


/* ==========================================================================
   9. PREMIUM FEATURES: PRESETS, MODULAR RESETS & MAZE BUILDERS
   ========================================================================== */

/**
 * Beautiful dynamic Toast alerts system
 */
function showToast(message, isError = false) {
    const existing = document.querySelector('.visualizer-toast');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.className = `visualizer-toast ${isError ? 'error' : 'success'}`;
    toast.innerHTML = `
        <div class="toast-content">
            <span class="toast-message">${message}</span>
        </div>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 2200);
}

/**
 * Save manual walls layout to localstorage
 */
function saveWallLayout(slot) {
    const walls = [];
    const weights = [];
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const node = gridState[r][c];
            if (node.weight === Infinity) {
                walls.push({ r, c });
            } else if (node.weight === WEIGHT_SWAMP) {
                weights.push({ r, c });
            }
        }
    }
    const layout = { walls, weights };
    localStorage.setItem(`visualizer-preset-slot-${slot}`, JSON.stringify(layout));
    showToast(`Current wall layout saved to Slot ${slot}!`);
}

/**
 * Load manual walls layout from localstorage
 */
function loadWallLayout(slot) {
    const saved = localStorage.getItem(`visualizer-preset-slot-${slot}`);
    if (!saved) {
        showToast(`Preset Slot ${slot} is empty!`, true);
        return;
    }
    
    clearWallsAndWeights();
    clearVisualPath();
    
    const { walls, weights } = JSON.parse(saved);
    
    if (walls) {
        for (const cell of walls) {
            const node = gridState[cell.r][cell.c];
            if (!node.isStart && !node.isTarget) {
                node.weight = Infinity;
                document.getElementById(`node-${cell.r}-${cell.c}`).classList.add('wall');
            }
        }
    }
    
    if (weights) {
        for (const cell of weights) {
            const node = gridState[cell.r][cell.c];
            if (!node.isStart && !node.isTarget) {
                node.weight = WEIGHT_SWAMP;
                const el = document.getElementById(`node-${cell.r}-${cell.c}`);
                el.classList.add('weight');
                el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`;
            }
        }
    }
    
    renderLiveGraphConsole();
    showToast(`Loaded Preset Slot ${slot}!`);
}

function clearWallsAndWeights() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const node = gridState[r][c];
            if (!node.isStart && !node.isTarget) {
                node.weight = WEIGHT_EMPTY;
                const el = document.getElementById(`node-${r}-${c}`);
                el.className = 'node';
                el.innerHTML = '';
            }
        }
    }
}

/**
 * Modular Board resets
 */
function clearAll() {
    createGrid();
    updateStats('-', '-', '-');
    showToast('Board fully cleared & reset!');
}

function clearVisualPath() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const el = document.getElementById(`node-${r}-${c}`);
            el.classList.remove('visited', 'shortest-path');
        }
    }
    updateStats('-', '-', '-');
}

function clearWallsOnly() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const node = gridState[r][c];
            if (node.weight === Infinity) {
                node.weight = WEIGHT_EMPTY;
                document.getElementById(`node-${r}-${c}`).classList.remove('wall');
            }
        }
    }
    clearVisualPath();
    renderLiveGraphConsole();
    showToast('All manual walls cleared!');
}

function clearWeightsOnly() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const node = gridState[r][c];
            if (node.weight === WEIGHT_SWAMP) {
                node.weight = WEIGHT_EMPTY;
                const el = document.getElementById(`node-${r}-${c}`);
                el.classList.remove('weight');
                el.innerHTML = '';
            }
        }
    }
    clearVisualPath();
    renderLiveGraphConsole();
    showToast('All swamp weights cleared!');
}

/**
 * Generate randomized walls using customizable density
 */
function generateRandomWalls() {
    if (isVisualizing) return;
    
    clearWallsAndWeights();
    clearVisualPath();
    
    const density = parseInt(wallDensitySlider.value) / 100;
    
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const node = gridState[r][c];
            if (node.isStart || node.isTarget) continue;
            
            const rand = Math.random();
            const el = document.getElementById(`node-${r}-${c}`);
            
            if (rand < density) {
                if (Math.random() < 0.75) {
                    node.weight = Infinity;
                    el.classList.add('wall');
                } else {
                    node.weight = WEIGHT_SWAMP;
                    el.classList.add('weight');
                    el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`;
                }
            }
        }
    }
    renderLiveGraphConsole();
    showToast(`Generated random terrain with ${Math.round(density * 100)}% density!`);
}

/**
 * Builds standard perfect Recursive Division Maze
 */
async function generateRecursiveDivisionMaze() {
    if (isVisualizing) return;
    
    clearWallsAndWeights();
    clearVisualPath();
    
    const wallsToDraw = [];

    function divide(startX, startY, width, height, orientation) {
        if (width < 3 || height < 3) return;

        const horizontal = orientation === 'horizontal';

        // Choose where to draw the wall
        let wy = startY + (horizontal ? Math.floor(Math.random() * (height - 2)) + 1 : 0);
        let wx = startX + (horizontal ? 0 : Math.floor(Math.random() * (width - 2)) + 1);

        // Choose where to put the passage/hole
        let py = wy + (horizontal ? 0 : Math.floor(Math.random() * height));
        let px = wx + (horizontal ? Math.floor(Math.random() * width) : 0);

        // Wall direction increments
        let dx = horizontal ? 1 : 0;
        let dy = horizontal ? 0 : 1;

        // Length of the wall
        let length = horizontal ? width : height;

        for (let i = 0; i < length; i++) {
            const curX = wx + i * dx;
            const curY = wy + i * dy;
            
            if (curX !== px || curY !== py) {
                const node = gridState[curY][curX];
                if (!node.isStart && !node.isTarget) {
                    wallsToDraw.push({ r: curY, c: curX });
                }
            }
        }

        // Recurse on divided segments
        if (horizontal) {
            // Top subgrid
            let nextWidth = width;
            let nextHeight = wy - startY;
            let nextOrient = chooseOrientation(nextWidth, nextHeight);
            divide(startX, startY, nextWidth, nextHeight, nextOrient);

            // Bottom subgrid
            nextWidth = width;
            nextHeight = startY + height - wy - 1;
            nextOrient = chooseOrientation(nextWidth, nextHeight);
            divide(startX, wy + 1, nextWidth, nextHeight, nextOrient);
        } else {
            // Left subgrid
            let nextWidth = wx - startX;
            let nextHeight = height;
            let nextOrient = chooseOrientation(nextWidth, nextHeight);
            divide(startX, startY, nextWidth, nextHeight, nextOrient);

            // Right subgrid
            nextWidth = startX + width - wx - 1;
            nextHeight = height;
            nextOrient = chooseOrientation(nextWidth, nextHeight);
            divide(wx + 1, startY, nextWidth, nextHeight, nextOrient);
        }
    }

    function chooseOrientation(w, h) {
        if (w < h) return 'horizontal';
        if (h < w) return 'vertical';
        return Math.random() < 0.5 ? 'horizontal' : 'vertical';
    }

    // Begin division of the entire grid board
    divide(0, 0, COLS, ROWS, chooseOrientation(COLS, ROWS));

    // Slow division draw animation for visual wow factor
    toggleControls(true);
    for (let i = 0; i < wallsToDraw.length; i++) {
        const wall = wallsToDraw[i];
        gridState[wall.r][wall.c].weight = Infinity;
        const el = document.getElementById(`node-${wall.r}-${wall.c}`);
        el.classList.add('wall');
        await new Promise(resolve => setTimeout(resolve, 6));
    }
    toggleControls(false);
    
    renderLiveGraphConsole();
    showToast('Recursive Division Maze generated successfully!');
}


/* ==========================================================================
   10. DOM EVENT BINDINGS
   ========================================================================== */

// Visualize execution trigger
btnVisualize.addEventListener('click', runVisualizer);

// Clear buttons
btnClearAll.addEventListener('click', clearAll);
btnClearPathOnly.addEventListener('click', () => {
    clearVisualPath();
    showToast('Visualization path cleared!');
});
btnClearWallsOnly.addEventListener('click', clearWallsOnly);
btnClearWeightsOnly.addEventListener('click', clearWeightsOnly);

// Maze triggers
btnGenRandom.addEventListener('click', generateRandomWalls);
btnGenRecursive.addEventListener('click', generateRecursiveDivisionMaze);

// Density Control
wallDensitySlider.addEventListener('input', (e) => {
    densityDisplay.innerText = `${e.target.value}%`;
});

// Presets Slots
btnSaveSlot1.addEventListener('click', () => saveWallLayout(1));
btnLoadSlot1.addEventListener('click', () => loadWallLayout(1));
btnSaveSlot2.addEventListener('click', () => saveWallLayout(2));
btnLoadSlot2.addEventListener('click', () => loadWallLayout(2));

// Speed control slider
speedSlider.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    const labels = { 1: 'Slow', 2: 'Medium', 3: 'Fast', 4: 'Instant' };
    
    speedDisplay.innerText = labels[val];
    currentSpeedDelay = val === 4 ? 0 : SPEED_DELAYS[val];
});

// Brush selector buttons
function selectBrush(brushType, activeBtn) {
    currentBrush = brushType;
    [btnBrushStart, btnBrushTarget, btnBrushWall, btnBrushWeight].forEach(btn => btn.classList.remove('active'));
    activeBtn.classList.add('active');
}

btnBrushStart.addEventListener('click', () => selectBrush('start', btnBrushStart));
btnBrushTarget.addEventListener('click', () => selectBrush('target', btnBrushTarget));
btnBrushWall.addEventListener('click', () => selectBrush('wall', btnBrushWall));
btnBrushWeight.addEventListener('click', () => selectBrush('weight', btnBrushWeight));

// Initialize Grid when file is loaded
window.addEventListener('DOMContentLoaded', () => {
    createGrid();
});