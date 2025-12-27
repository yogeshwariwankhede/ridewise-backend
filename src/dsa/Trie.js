class TrieNode {
  constructor() {
    this.children = {};
    this.isEndOfWord = false;
    this.location = null;
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
  }

  // Insert a location into the Trie
  insert(location) {
    let node = this.root;
    const lowerLocation = location.toLowerCase();

    for (let char of lowerLocation) {
      if (!node.children[char]) {
        node.children[char] = new TrieNode();
      }
      node = node.children[char];
    }

    node.isEndOfWord = true;
    node.location = location; // Store original location with proper casing
  }

  // Search for locations that match the prefix
  search(prefix) {
    if (!prefix) return [];

    let node = this.root;
    const lowerPrefix = prefix.toLowerCase();

    // Traverse to the end of the prefix
    for (let char of lowerPrefix) {
      if (!node.children[char]) {
        return []; // Prefix not found
      }
      node = node.children[char];
    }

    // Collect all words with this prefix
    const results = [];
    this._collectWords(node, results);
    return results;
  }

  // Helper method to collect all words from a node
  _collectWords(node, results) {
    if (node.isEndOfWord) {
      results.push(node.location);
    }

    for (let char in node.children) {
      this._collectWords(node.children[char], results);
    }
  }

  // Check if exact location exists
  exists(location) {
    let node = this.root;
    const lowerLocation = location.toLowerCase();

    for (let char of lowerLocation) {
      if (!node.children[char]) {
        return false;
      }
      node = node.children[char];
    }

    return node.isEndOfWord;
  }

  // Get all locations in the Trie
  getAllLocations() {
    const results = [];
    this._collectWords(this.root, results);
    return results;
  }
}

module.exports = Trie;