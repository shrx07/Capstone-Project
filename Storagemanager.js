export class StorageManager {
  constructor(key) {
    this.STORAGE_KEY = key;
  }
 
  // Load data from localStorage
  load() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (err) {
      console.error("StorageManager: Error loading data →", err);
      return [];
    }
  }
 
  // Save data to localStorage
  save(data) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error("StorageManager: Error saving data →", err);
    }
  }
 
  // Clear all data from localStorage
  clear() {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (err) {
      console.error("StorageManager: Error clearing data →", err);
    }
  }
}
 