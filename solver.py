import time
from collections import deque
import heapq

# ===============================
# PUZZLE CONFIG
# ===============================

START = (5, 8, 2, 7, 3, 6, 0, 1, 4)
GOAL  = (1, 2, 3, 4, 5, 6, 7, 8, 0)

# ===============================
# PUZZLE HELPERS
# ===============================

def get_neighbors(state):
    neighbors = []
    i = state.index(0)
    r, c = divmod(i, 3)
    for dr, dc in [(-1,0),(1,0),(0,-1),(0,1)]:
        nr, nc = r + dr, c + dc
        if 0 <= nr < 3 and 0 <= nc < 3:
            j = nr * 3 + nc
            ns = list(state)
            ns[i], ns[j] = ns[j], ns[i]
            neighbors.append(tuple(ns))
    return neighbors

def heuristic(state):
    """Manhattan distance heuristic for A*"""
    h = 0
    for i, val in enumerate(state):
        if val != 0:
            goal_r, goal_c = divmod(val - 1, 3)
            curr_r, curr_c = divmod(i, 3)
            h += abs(curr_r - goal_r) + abs(curr_c - goal_c)
    return h

def print_board(state):
    for i in range(0, 9, 3):
        row = state[i:i+3]
        print(' '.join(str(x) if x != 0 else '_' for x in row))
    print()

def print_solution(path, algo_name, nodes, elapsed):
    print(f"{'='*40}")
    print(f"  Algorithm : {algo_name}")
    print(f"  Steps     : {len(path) - 1}")
    print(f"  Nodes     : {nodes}")
    print(f"  Time      : {elapsed:.4f}s")
    print(f"{'='*40}")
    for step, state in enumerate(path):
        print(f"Step {step}:")
        print_board(state)

# ===============================
# BFS
# ===============================

def bfs(start, goal):
    queue = deque([(start, [start])])
    visited = {start}
    nodes = 0

    while queue:
        state, path = queue.popleft()
        nodes += 1
        if state == goal:
            return path, nodes
        for ns in get_neighbors(state):
            if ns not in visited:
                visited.add(ns)
                queue.append((ns, path + [ns]))
    return None, nodes

# ===============================
# DFS
# ===============================

def dfs(start, goal):
    stack = [(start, [start])]
    visited = {start}
    nodes = 0

    while stack:
        state, path = stack.pop()
        nodes += 1
        if state == goal:
            return path, nodes
        for ns in get_neighbors(state):
            if ns not in visited:
                visited.add(ns)
                stack.append((ns, path + [ns]))
    return None, nodes

# ===============================
# A*
# ===============================

def astar(start, goal):
    heap = [(heuristic(start), 0, start, [start])]
    cost = {start: 0}
    nodes = 0

    while heap:
        f, g, state, path = heapq.heappop(heap)
        nodes += 1
        if state == goal:
            return path, nodes
        for ns in get_neighbors(state):
            ng = g + 1
            if ns not in cost or ng < cost[ns]:
                cost[ns] = ng
                heapq.heappush(heap, (ng + heuristic(ns), ng, ns, path + [ns]))
    return None, nodes

# ===============================
# MAIN
# ===============================

if __name__ == '__main__':
    print("\n8-Puzzle Solver — Python")
    print(f"Start: {START}")
    print(f"Goal : {GOAL}\n")

    for name, func in [("BFS", bfs), ("DFS", dfs), ("A*", astar)]:
        t0 = time.time()
        path, nodes = func(START, GOAL)
        elapsed = time.time() - t0

        if path:
            print_solution(path, name, nodes, elapsed)
        else:
            print(f"{name}: No solution found.")
