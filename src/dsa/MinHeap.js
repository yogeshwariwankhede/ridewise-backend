class MinHeap {
  constructor() {
    this.heap = [];
  }

  // Get parent index
  getParentIndex(index) {
    return Math.floor((index - 1) / 2);
  }

  // Get left child index
  getLeftChildIndex(index) {
    return 2 * index + 1;
  }

  // Get right child index
  getRightChildIndex(index) {
    return 2 * index + 2;
  }

  // Swap two elements
  swap(index1, index2) {
    [this.heap[index1], this.heap[index2]] = [this.heap[index2], this.heap[index1]];
  }

  // Insert a ride into the heap
  insert(ride) {
    this.heap.push(ride);
    this.heapifyUp(this.heap.length - 1);
  }

  // Heapify up (bubble up)
  heapifyUp(index) {
    while (index > 0) {
      const parentIndex = this.getParentIndex(index);
      
      if (this.heap[parentIndex].price <= this.heap[index].price) {
        break;
      }
      
      this.swap(parentIndex, index);
      index = parentIndex;
    }
  }

  // Extract minimum (cheapest ride)
  extractMin() {
    if (this.heap.length === 0) return null;
    if (this.heap.length === 1) return this.heap.pop();

    const min = this.heap[0];
    this.heap[0] = this.heap.pop();
    this.heapifyDown(0);
    
    return min;
  }

  // Heapify down (bubble down)
  heapifyDown(index) {
    while (true) {
      let smallest = index;
      const leftIndex = this.getLeftChildIndex(index);
      const rightIndex = this.getRightChildIndex(index);

      if (leftIndex < this.heap.length && this.heap[leftIndex].price < this.heap[smallest].price) {
        smallest = leftIndex;
      }

      if (rightIndex < this.heap.length && this.heap[rightIndex].price < this.heap[smallest].price) {
        smallest = rightIndex;
      }

      if (smallest === index) break;

      this.swap(index, smallest);
      index = smallest;
    }
  }

  // Get all rides sorted by price (without removing them)
  getSortedRides() {
    const sorted = [];
    const tempHeap = [...this.heap];
    
    while (this.heap.length > 0) {
      sorted.push(this.extractMin());
    }
    
    this.heap = tempHeap;
    return sorted;
  }

  // Get top N cheapest rides
  getTopN(n) {
    const result = [];
    const tempHeap = [...this.heap];
    
    for (let i = 0; i < n && this.heap.length > 0; i++) {
      result.push(this.extractMin());
    }
    
    this.heap = tempHeap;
    return result;
  }

  // Get size
  size() {
    return this.heap.length;
  }

  // Check if empty
  isEmpty() {
    return this.heap.length === 0;
  }

  // Peek at minimum without removing
  peek() {
    return this.heap.length > 0 ? this.heap[0] : null;
  }
}

module.exports = MinHeap;