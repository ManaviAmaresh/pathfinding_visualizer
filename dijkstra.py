"""
==========================================================================
Dijkstra's Shortest Path Algorithm - Data Structures & Algorithms (DSA)
College Exam Project by: Manavi K A
==========================================================================

This is a pure Python implementation of Dijkstra's Algorithm from scratch,
strictly using custom primitive Data Structures without any external libraries.

Key Data Structures Implemented:
1. Binary Min-Heap (Priority Queue): Used to retrieve the next vertex with 
   the minimum tentative distance in O(log V) time.
2. Adjacency List (Graph): Used to represent vertices and weighted edges.
3. Hash Map / Dictionary tracking: Parent linkages (for path backtracking) 
   and shortest-path distance records.
"""

import sys
import time

# ==========================================================================
# 1. DATA STRUCTURE: Binary Min-Heap (Priority Queue)
# ==========================================================================

class HeapNode:
    """Represents a node inside the Min-Heap."""
    def __init__(self, vertex, distance):
        self.vertex = vertex
        self.distance = distance

    def __repr__(self):
        return f"({self.vertex}: {self.distance})"


class MinHeap:
    """
    A custom Binary Min-Heap implementation.
    Optimizes finding and extracting the minimum distance node in logarithmic time.
    """
    def __init__(self):
        self.heap = []

    def is_empty(self):
        return len(self.heap) == 0

    def size(self):
        return len(self.heap)

    def insert(self, vertex, distance):
        """Insert a vertex with its tentative distance into the Heap."""
        new_node = HeapNode(vertex, distance)
        self.heap.append(new_node)
        self.heapify_up(len(self.heap) - 1)

    def extract_min(self):
        """Extract the vertex with the minimum tentative distance."""
        if self.is_empty():
            return None
        if len(self.heap) == 1:
            return self.heap.pop()

        root = self.heap[0]
        # Move the last element to the root and bubble down
        self.heap[0] = self.heap.pop()
        self.heapify_down(0)
        return root

    def heapify_up(self, index):
        """Bubble up the element at index to restore heap properties."""
        while index > 0:
            parent_idx = (index - 1) // 2
            if self.heap[index].distance < self.heap[parent_idx].distance:
                # Swap elements
                self.heap[index], self.heap[parent_idx] = self.heap[parent_idx], self.heap[index]
                index = parent_idx
            else:
                break

    def heapify_down(self, index):
        """Bubble down the element at index to restore heap properties."""
        length = len(self.heap)
        while True:
            left_child = 2 * index + 1
            right_child = 2 * index + 2
            smallest = index

            if left_child < length and self.heap[left_child].distance < self.heap[smallest].distance:
                smallest = left_child

            if right_child < length and self.heap[right_child].distance < self.heap[smallest].distance:
                smallest = right_child

            if smallest != index:
                # Swap elements
                self.heap[index], self.heap[smallest] = self.heap[smallest], self.heap[index]
                index = smallest
            else:
                break

    def print_heap_state(self):
        """Helper to print visual structure of the Heap array."""
        return " -> ".join([str(node) for node in self.heap])


# ==========================================================================
# 2. DATA STRUCTURE: Graph (Adjacency List representation)
# ==========================================================================

class Graph:
    """
    Representing a graph using an Adjacency List.
    Maintains a mapping of vertices to a list of (neighbor, weight) tuples.
    """
    def __init__(self):
        self.adj_list = {}

    def add_vertex(self, vertex):
        """Add a new node/vertex to the graph."""
        if vertex not in self.adj_list:
            self.adj_list[vertex] = []

    def add_edge(self, source, destination, weight):
        """Add a weighted edge between two vertices (directed)."""
        self.add_vertex(source)
        self.add_vertex(destination)
        self.adj_list[source].append((destination, weight))

    def get_neighbors(self, vertex):
        """Get the neighbors of a given vertex."""
        return self.adj_list.get(vertex, [])

    def print_graph(self):
        """Visual representation of the Adjacency List structure."""
        print("\n--- GRAPH REPRESENTATION (Adjacency List) ---")
        for vertex, edges in self.adj_list.items():
            edges_str = ", ".join([f"{dest}(weight:{w})" for dest, w in edges])
            print(f"  Node [{vertex}] -> [{edges_str if edges_str else 'No outgoing edges'}]")
        print("---------------------------------------------\n")


# ==========================================================================
# 3. ALGORITHM: Dijkstra's Shortest Path Implementation
# ==========================================================================

def dijkstra(graph, start_vertex, target_vertex):
    """
    Dijkstra's Algorithm utilizing our custom Min-Heap.
    Tracks distances, execution steps, and traces the absolute shortest path.
    """
    print(f"Executing Dijkstra's Algorithm from '{start_vertex}' to '{target_vertex}'...")
    start_time = time.perf_counter()

    # Step A: Initialize distance maps
    # Distance to start node is 0, all other nodes are initialized to infinity
    distances = {vertex: sys.maxsize for vertex in graph.adj_list}
    distances[start_vertex] = 0

    # Dictionary to store parent/prev nodes to reconstruct path later
    parents = {vertex: None for vertex in graph.adj_list}

    # Step B: Initialize our Min-Heap Priority Queue
    priority_queue = MinHeap()
    priority_queue.insert(start_vertex, 0)

    visited_count = 0
    step = 1

    print("\n--- DETAILED ITERATION TRACE (Priority Queue State) ---")
    
    while not priority_queue.is_empty():
        # Trace current queue state
        print(f"Step {step} | Heap State: [ {priority_queue.print_heap_state()} ]")
        
        # 1. Extract node with lowest distance
        min_node = priority_queue.extract_min()
        current_vertex = min_node.vertex
        current_distance = min_node.distance
        
        print(f"       -> Extracted Minimum: Node '{current_vertex}' (Current Cost: {current_distance})")
        visited_count += 1

        # Early termination check: if target is reached, we are done
        if current_vertex == target_vertex:
            print(f"       -> Target '{target_vertex}' extracted! Shortest path secured.")
            break

        # 2. Relax neighboring edges of the current vertex
        for neighbor, weight in graph.get_neighbors(current_vertex):
            tentative_distance = current_distance + weight
            
            # If a shorter path to neighbor is discovered
            if tentative_distance < distances[neighbor]:
                print(f"          * Relaxing edge: {current_vertex} --(weight:{weight})--> {neighbor}")
                print(f"            Updating distance of '{neighbor}': {distances[neighbor]} -> {tentative_distance}")
                
                distances[neighbor] = tentative_distance
                parents[neighbor] = current_vertex
                
                # Push the updated node to Min-Heap
                priority_queue.insert(neighbor, tentative_distance)
        
        step += 1
        print("-" * 65)

    end_time = time.perf_counter()
    execution_time_ms = (end_time - start_time) * 1000

    # Step C: Reconstruct shortest path by backtracking
    path = []
    curr = target_vertex
    while curr is not None:
        path.insert(0, curr)
        curr = parents[curr]

    # Verify if a valid path exists (distance is not Infinity)
    path_found = distances[target_vertex] != sys.maxsize

    return {
        "path": path if path_found else [],
        "cost": distances[target_vertex] if path_found else "Infinity",
        "visited_nodes_count": visited_count,
        "execution_time_ms": execution_time_ms
    }


# ==========================================================================
# 4. EXECUTION / DEMO PLAYGROUND
# ==========================================================================

if __name__ == "__main__":
    print("=" * 80)
    print("      DIJKSTRA'S PATHFINDING CORE ALGORITHM - DATA STRUCTURES PROJECT")
    print("                  SUBMITTED BY STUDENT: MANAVI AMARESH")
    print("=" * 80)

    # 1. Instantiate Graph
    g = Graph()

    # 2. Add edges to model a weighted transport routing map
    # Graph Layout:
    #      (2)       (1)
    #   A -----> B -----> C
    #   |        |        |
    #   | (4)    | (3)    | (5)
    #   v   (1)  v   (2)  v
    #   D -----> E -----> F
    #   \                 ^
    #    \______________/
    #          (6)
    
    g.add_edge('A', 'B', 2)
    g.add_edge('A', 'D', 4)
    g.add_edge('B', 'C', 1)
    g.add_edge('B', 'E', 3)
    g.add_edge('C', 'F', 5)
    g.add_edge('D', 'E', 1)
    g.add_edge('D', 'F', 6)
    g.add_edge('E', 'F', 2)

    # Print the custom graph data structure
    g.print_graph()

    # 3. Compute Dijkstra's Shortest Path
    start_node = 'A'
    target_node = 'F'
    results = dijkstra(g, start_node, target_node)

    # 4. Output final analytical metrics
    print("\n" + "=" * 50)
    print("                 FINAL REPORT")
    print("=" * 50)
    print(f"  Student Name      : Manavi Amaresh")
    print(f"  Start Node        : {start_node}")
    print(f"  Target Node       : {target_node}")
    print(f"  Shortest Path     : {' -> '.join(results['path']) if results['path'] else 'No Path Found'}")
    print(f"  Total Path Weight : {results['cost']}")
    print(f"  Nodes Explored    : {results['visited_nodes_count']}")
    print(f"  Execution Time    : {results['execution_time_ms']:.4f} ms")
    print("=" * 50 + "\n")