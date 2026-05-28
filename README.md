# Path Finding Visualizer Using Dijkstra's Algorithm

An interactive visualization project that demonstrates how **Dijkstra's Algorithm** finds the shortest path between two nodes in a weighted graph.

This project was developed as a DAA academic project to visually explain graph traversal, shortest path computation, adjacency list representation, and Min-Heap based priority queue operations.

---

## 📌 Project Objective

The main objective of this project is to visualize the working of **Dijkstra’s Shortest Path Algorithm** in real-time.

The visualizer helps users understand:

* How nodes are explored
* How shortest paths are calculated
* How weighted paths affect traversal
* How graph data structures work internally

---

## ⚡ Dijkstra's Algorithm

This project uses **Dijkstra's Algorithm**, a famous graph algorithm used to find the shortest path between nodes in a weighted graph.

### Algorithm Working:

1. Start from the source node
2. Assign distance 0 to source and Infinity to others
3. Use a Min-Heap Priority Queue to always select the nearest node
4. Relax neighboring edges
5. Continue until target node is reached

### Time Complexity

Using Binary Min-Heap Optimization:

O((V + E) log V)

Where:

* V = Vertices
* E = Edges

---

## 🚀 Features

* Interactive Grid System
* Start and Target Node Placement
* Wall / Obstacle Creation
* Weighted Nodes (Cost = 5)
* Real-time Path Visualization
* Animated Node Exploration
* Recursive Division Maze Generation
* Random Terrain Generation
* Adjustable Visualization Speed
* Save & Load Grid Presets
* Live Graph Adjacency List Console
* Statistics Dashboard

---

## 🛠️ Technologies Used

* HTML5
* CSS3
* JavaScript
* Graph Data Structures
* Binary Min-Heap
* Adjacency List Representation

---

## 📚 Data Structures Used

### 1. Graph (Adjacency List)

Stores all nodes and weighted edges.

### 2. Binary Min-Heap

Used as the Priority Queue for efficient shortest path computation.

### 3. Node Grid System

Each grid cell behaves as a graph vertex.

---

## ▶️ How to Run the Project

1. Download or Clone the Repository
2. Open the project folder in VS Code
3. Open `index.html`
4. Run using Live Server Extension

---

## 🎮 How to Use

1. Place Start and Target nodes
2. Draw walls or weighted cells
3. Generate mazes if required
4. Click **Run Dijkstra**
5. Observe shortest path traversal visually

---

## 👩‍💻 Author

**Manavi Amaresh**

Path Finding Visualizer Using Dijkstra's Algorithm

DAA Academic Project

---

## 📄 Educational Purpose

This project is created for educational and academic learning purposes to understand shortest path algorithms and graph data structures visually.
