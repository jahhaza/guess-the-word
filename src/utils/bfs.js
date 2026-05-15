/**
 * BFS (Breadth-First Search) utilities for the Tebak Kata game.
 *
 * BFS THEORY:
 * BFS is a graph traversal algorithm that explores all neighboring
 * nodes first before moving deeper. BFS uses a QUEUE data structure
 * (FIFO) so nodes are processed level by level.
 *
 * KEY PROPERTIES OF BFS:
 * - Guarantees finding the SHORTEST path on unweighted graphs
 * - Time complexity: O(V + E) — V = nodes, E = edges
 * - Uses a queue and visited set to avoid cycles
 *
 * APPLICATION IN THIS GAME:
 * - Each word is a NODE in the graph
 * - Two words are connected (EDGE) if they differ by exactly 1 char (same length)
 * - BFS computes the minimum number of steps from guess to answer
 * - Feedback is given to the player: fewer steps = closer
 */

/**
 * Builds an adjacency list graph from a list of words.
 * Two words are connected if they differ by exactly ONE character (same length).
 *
 * Example: "buku" and "buka" are connected (differ only 'u' → 'a')
 *          "buku" and "meja" are NOT connected (differ by 4 chars)
 *
 * @param {string[]} words - List of unique words of the same length
 * @returns {Object} Adjacency graph: { "word": ["neighbor1", "neighbor2", ...] }
 */
export function buildGraph(words) {
  // Initialize: each word starts with an empty neighbors array
  const graph = {};
  words.forEach((w) => (graph[w] = []));

  // Check every pair: if diff by 1 char → add edge
  for (let i = 0; i < words.length; i++) {
    for (let j = i + 1; j < words.length; j++) {
      if (diffByOne(words[i], words[j])) {
        graph[words[i]].push(words[j]); // Bidirectional edge (undirected graph)
        graph[words[j]].push(words[i]);
      }
    }
  }
  return graph;
}

/**
 * Checks if two strings of EQUAL length differ by exactly 1 character.
 * Used as the edge condition for building the word graph.
 *
 * @param {string} a - First word
 * @param {string} b - Second word
 * @returns {boolean} true if they differ by exactly 1 character
 */
function diffByOne(a, b) {
  // Length must be equal — mandatory for single-letter transformation
  if (a.length !== b.length) return false;
  let diffs = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) diffs++;
    if (diffs > 1) return false; // Early exit: already more than 1 diff
  }
  return diffs === 1;
}

/**
 * BFS to find the SHORTEST DISTANCE from start word to target word.
 * Returns the minimum number of edges (steps).
 *
 * ALGORITHM:
 * 1. Push start node into the queue with distance 0
 * 2. While queue is not empty:
 *    a. Dequeue the front node (FIFO)
 *    b. Check all its neighbors
 *    c. If neighbor == target → return distance + 1 (SHORTEST PATH GUARANTEED)
 *    d. If not visited → mark visited, enqueue
 * 3. If queue empties → return -1 (no path exists)
 *
 * @param {Object} graph - Adjacency graph from buildGraph()
 * @param {string} start - Start word (player's guess)
 * @param {string} target - Target word (answer)
 * @returns {number} Shortest distance, or -1 if no path exists
 */
export function bfsDistance(graph, start, target) {
  // Special case: guess equals answer
  if (start === target) return 0;
  // If start or target is not in the graph
  if (!graph[start] || !graph[target]) return -1;

  // BFS queue: each element is [word, distance_from_start]
  const queue = [[start, 0]];
  // Visited set: tracks already-visited nodes (avoids cycles)
  const visited = new Set([start]);

  while (queue.length > 0) {
    // Dequeue — take the front element (FIFO)
    const [current, dist] = queue.shift();

    // Explore all neighbors of the current node
    for (const neighbor of graph[current] || []) {
      if (neighbor === target) return dist + 1; // Target found!
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([neighbor, dist + 1]); // Enqueue with distance + 1
      }
    }
  }
  // Queue emptied without finding the target → not connected
  return -1;
}

/**
 * BFS to find the SHORTEST PATH (array of words) from start to target.
 * Useful for displaying the transformation steps.
 *
 * Difference from bfsDistance: this stores the full path,
 * not just the distance. Suitable for showing the word chain.
 *
 * @param {Object} graph - Adjacency graph from buildGraph()
 * @param {string} start - Start word
 * @param {string} target - Target word
 * @returns {string[]|null} Path array from start to target, or null if dead-end
 */
export function bfsPath(graph, start, target) {
  if (start === target) return [start];
  if (!graph[start] || !graph[target]) return null;

  // Queue holds PATHs, not just nodes
  const queue = [[start]];
  const visited = new Set([start]);

  while (queue.length > 0) {
    const path = queue.shift();
    const current = path[path.length - 1]; // Last node in the path

    for (const neighbor of graph[current] || []) {
      if (neighbor === target) return [...path, neighbor]; // Full path found
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...path, neighbor]); // Append neighbor to path
      }
    }
  }
  return null; // No connecting path exists
}
