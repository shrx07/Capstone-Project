import { Transaction }   from "./Transaction.js";
import { StorageManager } from "./StorageManager.js";
 
export class TransactionManager {
  constructor() {
    this.storage      = new StorageManager("moneymate_transactions");
    this.transactions = this.storage.load();
  }
 
  // generate unique ID
  _generateId() {
    return "tx_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6);
  }
 
  // CREATE
  add(amount, date, category, subCategory, description) {
    try {
      const tx = new Transaction(
        this._generateId(),
        amount,
        date,
        category,
        subCategory,
        description
      );
      this.transactions.unshift(tx); // newest first
      this.storage.save(this.transactions);
      return tx;
    } catch (err) {
      console.error("TransactionManager: Error adding →", err);
      throw err;
    }
  }
 
  // READ
  getAll() {
    return [...this.transactions];
  }
 
  getById(id) {
    return this.transactions.find(tx => tx.id === id) || null;
  }
 
  // UPDATE
  update(id, amount, date, category, subCategory, description) {
    try {
      const index = this.transactions.findIndex(tx => tx.id === id);
      if (index === -1) throw new Error("Transaction not found: " + id);
 
      this.transactions[index] = {
        ...this.transactions[index],
        amount:      parseFloat(amount),
        date,
        category,
        subCategory,
        description: description || ""
      };
 
      this.storage.save(this.transactions);
      return this.transactions[index];
    } catch (err) {
      console.error("TransactionManager: Error updating →", err);
      throw err;
    }
  }
 
  // DELETE 

  delete(id) {
    try {
      const before = this.transactions.length;
      this.transactions = this.transactions.filter(tx => tx.id !== id);
      if (this.transactions.length === before) throw new Error("ID not found: " + id);
      this.storage.save(this.transactions);
    } catch (err) {
      console.error("TransactionManager: Error deleting →", err);
      throw err;
    }
  }
 
  //  SUMMARY CALCULATIONS 
  getTotalIncome() {
    return this.transactions
      .filter(tx => tx.category === "Income")
      .reduce((sum, tx) => sum + tx.amount, 0);
  }
 
  getTotalExpense() {
    return this.transactions
      .filter(tx => tx.category === "Expense")
      .reduce((sum, tx) => sum + tx.amount, 0);
  }
 
  getNetBalance() {
    return this.getTotalIncome() - this.getTotalExpense();
  }
 
  // FILTER 
  filter({ category, subCategory, dateFrom, dateTo }) {
    return this.transactions.filter(tx => {
      if (category    && category    !== "all" && tx.category    !== category)    return false;
      if (subCategory && subCategory !== "all" && tx.subCategory !== subCategory) return false;
      if (dateFrom && tx.date < dateFrom) return false;
      if (dateTo   && tx.date > dateTo)   return false;
      return true;
    });
  }
 
  //  SORT 
sort(txList, sortBy) {
    const list = [...txList];
    switch (sortBy) {
      case "date-asc":    return list.sort((a, b) => a.date.localeCompare(b.date));
      case "date-desc":   return list.sort((a, b) => b.date.localeCompare(a.date));
      case "amount-asc":  return list.sort((a, b) => a.amount - b.amount);
      case "amount-desc": return list.sort((a, b) => b.amount - a.amount);
      default:            return list;
    }
  }
 
  //  EXPENSE BY SUB-CATEGORY (for chart)  
getExpenseBySubCategory() {
    const map = {};
    this.transactions
      .filter(tx => tx.category === "Expense")
      .forEach(tx => {
        map[tx.subCategory] = (map[tx.subCategory] || 0) + tx.amount;
      });
    return map;
  }
 
  //  CSV EXPORT 

  toCSV() {
    const headers = ["ID", "Date", "Category", "Sub-Category", "Description", "Amount"];
    const rows = this.transactions.map(tx => [
      tx.id,
      tx.date,
      tx.category,
      tx.subCategory,
      `"${tx.description.replace(/"/g, '""')}"`,
      tx.amount.toFixed(2)
    ]);
    return [headers, ...rows].map(r => r.join(",")).join("\n");
  }
}
 