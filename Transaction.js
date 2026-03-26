export class Transaction {
  constructor(id, amount, date, category, subCategory, description) {
    this.id          = id;
    this.amount      = parseFloat(amount);
    this.date        = date;
    this.category    = category;       // "Income" | "Expense"
    this.subCategory = subCategory;
    this.description = description || "";
    this.createdAt   = new Date().toISOString();
  }
}