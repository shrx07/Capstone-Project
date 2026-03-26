
import { TransactionManager } from "./TransactionManager.js";
import { Validator }          from "./Validator.js";
import { ChartManager }       from "./ChartManager.js";

export class UIController {
  constructor() {
    this.manager      = new TransactionManager();
    this.charts       = new ChartManager();
    this.editId       = null;
    this.deleteId     = null;
    this.toastTimer   = null;

    // Sub-category data
    this.subCategories = {
      Income:  ["Salary", "Allowances", "Bonus", "Petty Cash", "Freelance", "Investment", "Other Income"],
      Expense: ["Rent", "Food", "Shopping", "Entertainment", "Transport", "Healthcare", "Education", "Utilities", "Other Expense"]
    };

    this._cacheDOMElements();
    this._attachEventListeners();
    this._setDefaultDate();
    this._renderAll();
  }

  //  Cache frequently used DOM elements 

  _cacheDOMElements() {
    // Header buttons
    this.openModalBtn   = document.getElementById("openModalBtn");
    this.downloadCSVBtn = document.getElementById("downloadCSV");

    // Summary cards
    this.totalIncomeEl  = document.getElementById("totalIncome");
    this.totalExpenseEl = document.getElementById("totalExpense");
    this.netBalanceEl   = document.getElementById("netBalance");

    // Filter controls
    this.filterCategory    = document.getElementById("filterCategory");
    this.filterSubCategory = document.getElementById("filterSubCategory");
    this.filterDateFrom    = document.getElementById("filterDateFrom");
    this.filterDateTo      = document.getElementById("filterDateTo");
    this.sortBy            = document.getElementById("sortBy");
    this.resetFiltersBtn   = document.getElementById("resetFilters");

    // Table
    this.transactionBody = document.getElementById("transactionBody");
    this.txCount         = document.getElementById("txCount");
    this.emptyState      = document.getElementById("emptyState");

    // Add/Edit Modal
    this.modalOverlay  = document.getElementById("modalOverlay");
    this.modalTitle    = document.getElementById("modalTitle");
    this.closeModalBtn = document.getElementById("closeModalBtn");
    this.cancelBtn     = document.getElementById("cancelBtn");
    this.submitBtn     = document.getElementById("submitBtn");

    // Form fields
    this.form           = document.getElementById("transactionForm");
    this.editIdInput    = document.getElementById("editId");
    this.amountInput    = document.getElementById("amount");
    this.dateInput      = document.getElementById("date");
    this.subCategorySel = document.getElementById("subCategory");
    this.descriptionTA  = document.getElementById("description");
    this.charCount      = document.getElementById("charCount");

    // Error message spans
    this.amountError      = document.getElementById("amountError");
    this.dateError        = document.getElementById("dateError");
    this.categoryError    = document.getElementById("categoryError");
    this.subCategoryError = document.getElementById("subCategoryError");
    this.descriptionError = document.getElementById("descriptionError");

    // Delete Confirmation Modal
    this.deleteOverlay    = document.getElementById("deleteOverlay");
    this.closeDeleteBtn   = document.getElementById("closeDeleteBtn");
    this.cancelDeleteBtn  = document.getElementById("cancelDeleteBtn");
    this.confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

    // Toast notification
    this.toast = document.getElementById("toast");
  }

  // Attach all event listeners 

  _attachEventListeners() {
    // Open modal for adding new transaction
    this.openModalBtn.addEventListener("click", () => this._openModal());

    // Close modal via X button or Cancel button
    this.closeModalBtn.addEventListener("click", () => this._closeModal());
    this.cancelBtn.addEventListener("click",     () => this._closeModal());

    // Close modal when clicking outside it
    this.modalOverlay.addEventListener("click", (e) => {
      if (e.target === this.modalOverlay) this._closeModal();
    });

    // Form submission
    this.form.addEventListener("submit", (e) => {
      e.preventDefault();
      this._handleFormSubmit();
    });

    // Category radio buttons — update sub-categories dropdown
    document.querySelectorAll('input[name="category"]').forEach(radio => {
      radio.addEventListener("change", () => {
        this._populateSubCategories(radio.value);
        this._clearFieldError("categoryError");
      });
    });

    // Description character counter
    this.descriptionTA.addEventListener("input", () => {
      const len = this.descriptionTA.value.length;
      this.charCount.textContent = `${len} / 100`;
    });

    // Filter & sort controls
    this.filterCategory.addEventListener("change", () => {
      this._updateFilterSubCategories();
      this._renderTransactions();
    });
    this.filterSubCategory.addEventListener("change", () => this._renderTransactions());
    this.filterDateFrom.addEventListener("change",    () => this._renderTransactions());
    this.filterDateTo.addEventListener("change",      () => this._renderTransactions());
    this.sortBy.addEventListener("change",            () => this._renderTransactions());
    this.resetFiltersBtn.addEventListener("click",    () => this._resetFilters());

    // Delete modal controls
    this.closeDeleteBtn.addEventListener("click",    () => this._closeDeleteModal());
    this.cancelDeleteBtn.addEventListener("click",   () => this._closeDeleteModal());
    this.confirmDeleteBtn.addEventListener("click",  () => this._confirmDelete());
    this.deleteOverlay.addEventListener("click", (e) => {
      if (e.target === this.deleteOverlay) this._closeDeleteModal();
    });

    // CSV export
    this.downloadCSVBtn.addEventListener("click", () => this._downloadCSV());

    // Close modals with Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this._closeModal();
        this._closeDeleteModal();
      }
    });
  }

  // Set today's date as default in the form
  _setDefaultDate() {
    const today = new Date().toISOString().split("T")[0];
    this.dateInput.value = today;
  }

  //  OPEN MODAL (Add or Edit mode) 
  _openModal(tx = null) {
    this._resetForm();

    if (tx) {
      // --- Edit mode ---
      this.editId                = tx.id;
      this.editIdInput.value     = tx.id;
      this.modalTitle.textContent = "Edit Transaction";
      this.submitBtn.innerHTML   = '<i class="fa-solid fa-check"></i> Update Transaction';

      this.amountInput.value     = tx.amount;
      this.dateInput.value       = tx.date;
      this.descriptionTA.value   = tx.description;
      this.charCount.textContent = `${tx.description.length} / 100`;

      // Pre-select the category radio button
      const radio = document.querySelector(`input[name="category"][value="${tx.category}"]`);
      if (radio) {
        radio.checked = true;
        this._populateSubCategories(tx.category);
        this.subCategorySel.value = tx.subCategory;
      }
    } else {
      // --- Add mode ---
      this.editId = null;
      this.modalTitle.textContent = "Add Transaction";
      this.submitBtn.innerHTML    = '<i class="fa-solid fa-check"></i> Save Transaction';
      this._setDefaultDate();
    }

    this.modalOverlay.classList.add("active");
    this.amountInput.focus();
  }

  //  CLOSE MODAL
  _closeModal() {
    this.modalOverlay.classList.remove("active");
    this._resetForm();
  }

  //  RESET FORM fields and errors 
  _resetForm() {
    this.form.reset();
    this.editId = null;
    this.editIdInput.value     = "";
    this.charCount.textContent = "0 / 100";

    // Reset sub-category dropdown
    this.subCategorySel.innerHTML = '<option value="">-- Select Category First --</option>';

    // Clear all error messages and invalid styles
    ["amountError","dateError","categoryError","subCategoryError","descriptionError"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = "";
    });
    [this.amountInput, this.dateInput, this.subCategorySel, this.descriptionTA].forEach(el => {
      if (el) el.classList.remove("invalid");
    });
  }

  //  POPULATE SUB-CATEGORY DROPDOWN based on category

_populateSubCategories(category) {
    const options = this.subCategories[category] || [];
    this.subCategorySel.innerHTML = '<option value="">-- Select Sub-Category --</option>';
    options.forEach(opt => {
      const el = document.createElement("option");
      el.value = opt;
      el.textContent = opt;
      this.subCategorySel.appendChild(el);
    });
  }

  //  FORM VALIDATION

_validateForm() {
    let isValid = true;

    // Validate amount
    const amountErr = Validator.validateAmount(this.amountInput.value);
    this._showFieldError("amountError", amountErr, this.amountInput);
    if (amountErr) isValid = false;

    // Validate date
    const dateErr = Validator.validateDate(this.dateInput.value);
    this._showFieldError("dateError", dateErr, this.dateInput);
    if (dateErr) isValid = false;

    // Validate category radio
    const selectedCat = document.querySelector('input[name="category"]:checked');
    const catErr = Validator.validateCategory(selectedCat ? selectedCat.value : null);
    this._showFieldError("categoryError", catErr, null);
    if (catErr) isValid = false;

    // Validate sub-category
    const subCatErr = Validator.validateSubCategory(this.subCategorySel.value);
    this._showFieldError("subCategoryError", subCatErr, this.subCategorySel);
    if (subCatErr) isValid = false;

    // Validate description
    const descErr = Validator.validateDescription(this.descriptionTA.value);
    this._showFieldError("descriptionError", descErr, this.descriptionTA);
    if (descErr) isValid = false;

    return isValid;
  }

  // Show or clear a field error message + red border
  _showFieldError(errorId, message, inputEl) {
    const errEl = document.getElementById(errorId);
    if (errEl) errEl.textContent = message || "";
    if (inputEl) {
      message ? inputEl.classList.add("invalid") : inputEl.classList.remove("invalid");
    }
  }

  // Clear a specific error message
  _clearFieldError(errorId) {
    const el = document.getElementById(errorId);
    if (el) el.textContent = "";
  }

  // HANDLE FORM SUBMIT (Create or Update)

_handleFormSubmit() {
    try {
      if (!this._validateForm()) return; // Stop if invalid

      const amount      = this.amountInput.value;
      const date        = this.dateInput.value;
      const category    = document.querySelector('input[name="category"]:checked').value;
      const subCategory = this.subCategorySel.value;
      const description = this.descriptionTA.value.trim();

      if (this.editId) {
        this.manager.update(this.editId, amount, date, category, subCategory, description);
        this._showToast("Transaction updated successfully!", "success");
      } else {
        this.manager.add(amount, date, category, subCategory, description);
        this._showToast("Transaction added successfully!", "success");
      }

      this._closeModal();
      this._renderAll();

    } catch (err) {
      console.error("UIController: Form submit error →", err);
      this._showToast("Something went wrong. Please try again.", "error");
    }
  }

  //  DELETE MODAL 

_openDeleteModal(id) {
    this.deleteId = id;
    this.deleteOverlay.classList.add("active");
  }

  _closeDeleteModal() {
    this.deleteId = null;
    this.deleteOverlay.classList.remove("active");
  }

  _confirmDelete() {
    try {
      if (!this.deleteId) return;
      this.manager.delete(this.deleteId);
      this._closeDeleteModal();
      this._renderAll();
      this._showToast("Transaction deleted.", "error");
    } catch (err) {
      console.error("UIController: Delete error →", err);
      this._showToast("Could not delete transaction.", "error");
    }
  }

  // RENDER SUMMARY CARDS 

  _renderSummary() {
    const income  = this.manager.getTotalIncome();
    const expense = this.manager.getTotalExpense();
    const balance = this.manager.getNetBalance();

    this.totalIncomeEl.textContent  = this._formatCurrency(income);
    this.totalExpenseEl.textContent = this._formatCurrency(expense);
    this.netBalanceEl.textContent   = this._formatCurrency(balance);

    // Color net balance green or red
    const balEl = document.querySelector(".balance-card .card-value");
    if (balEl) balEl.style.color = balance >= 0 ? "var(--green)" : "var(--red)";
  }

  //  RENDER TRANSACTION TABLE

_renderTransactions() {
    try {
      const category    = this.filterCategory.value;
      const subCategory = this.filterSubCategory.value;
      const dateFrom    = this.filterDateFrom.value;
      const dateTo      = this.filterDateTo.value;
      const sortByVal   = this.sortBy.value;

      let list = this.manager.filter({ category, subCategory, dateFrom, dateTo });
      list     = this.manager.sort(list, sortByVal);

      this.transactionBody.innerHTML = "";

      if (list.length === 0) {
        this.emptyState.style.display = "flex";
        this.txCount.textContent      = "0 transactions";
        return;
      }

      this.emptyState.style.display = "none";
      this.txCount.textContent = `${list.length} transaction${list.length > 1 ? "s" : ""}`;

      list.forEach(tx => {
        const tr       = document.createElement("tr");
        const isIncome = tx.category === "Income";

        tr.innerHTML = `
          <td>${this._formatDate(tx.date)}</td>
          <td>
            <span class="badge ${isIncome ? "badge-income" : "badge-expense"}">
              <i class="fa-solid fa-arrow-${isIncome ? "up" : "down"}"></i>
              ${tx.category}
            </span>
          </td>
          <td>${tx.subCategory}</td>
          <td>${tx.description || '<span style="color:var(--muted)">—</span>'}</td>
          <td class="${isIncome ? "amount-income" : "amount-expense"}">
            ${isIncome ? "+" : "−"}${this._formatCurrency(tx.amount)}
          </td>
          <td>
            <div class="action-btns">
              <button class="btn-edit"   title="Edit"   data-id="${tx.id}">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button class="btn-delete" title="Delete" data-id="${tx.id}">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </td>
        `;
        this.transactionBody.appendChild(tr);
      });

      // Attach events to Edit and Delete buttons
      this.transactionBody.querySelectorAll(".btn-edit").forEach(btn => {
        btn.addEventListener("click", () => {
          const tx = this.manager.getById(btn.dataset.id);
          if (tx) this._openModal(tx);
        });
      });

      this.transactionBody.querySelectorAll(".btn-delete").forEach(btn => {
        btn.addEventListener("click", () => {
          this._openDeleteModal(btn.dataset.id);
        });
      });

    } catch (err) {
      console.error("UIController: Render transactions error →", err);
    }
  }

  //  UPDATE FILTER SUB-CATEGORY OPTIONS  

_updateFilterSubCategories() {
    const cat = this.filterCategory.value;
    this.filterSubCategory.innerHTML = '<option value="all">All</option>';
    if (cat === "all") return;
    (this.subCategories[cat] || []).forEach(opt => {
      const el = document.createElement("option");
      el.value = opt; el.textContent = opt;
      this.filterSubCategory.appendChild(el);
    });
  }

  // RESET ALL FILTERS 

 _resetFilters() {
    this.filterCategory.value    = "all";
    this.filterSubCategory.value = "all";
    this.filterSubCategory.innerHTML = '<option value="all">All</option>';
    this.filterDateFrom.value    = "";
    this.filterDateTo.value      = "";
    this.sortBy.value            = "date-desc";
    this._renderTransactions();
  }

  //  CSV DOWNLOAD 

 _downloadCSV() {
    try {
      const csv  = this.manager.toCSV();
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url  = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href     = url;
      link.download = `moneymate_${new Date().toISOString().split("T")[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      this._showToast("CSV downloaded successfully!", "success");
    } catch (err) {
      console.error("UIController: CSV export error →", err);
      this._showToast("Could not export CSV.", "error");
    }
  }

  //  RENDER EVERYTHING                  

_renderAll() {
    this._renderSummary();
    this._renderTransactions();
    this.charts.renderPieChart(this.manager.getExpenseBySubCategory());
    this.charts.renderBarChart(
      this.manager.getTotalIncome(),
      this.manager.getTotalExpense(),
      this.manager.getNetBalance()
    );
  }

  // TOAST NOTIFICATION 

  _showToast(message, type = "success") {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toast.textContent = message;
    this.toast.className   = `toast ${type} show`;
    this.toastTimer = setTimeout(() => {
      this.toast.classList.remove("show");
    }, 3000);
  }

  // FORMAT HELPERS 
  _formatCurrency(amount) {
    return "₹" + parseFloat(amount).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  _formatDate(dateStr) {
    try {
      const [y, m, d] = dateStr.split("-");
      const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      return `${d} ${months[parseInt(m, 10) - 1]} ${y}`;
    } catch {
      return dateStr;
    }
  }
}