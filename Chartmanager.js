export class ChartManager {
  constructor() {
    this.pieChart = null;
    this.barChart = null;
  }

  // ── Pie / Doughnut Chart: Expense by Sub-Category ────────
  renderPieChart(expenseMap) {
    try {
      const labels = Object.keys(expenseMap);
      const data   = Object.values(expenseMap);
      const chartNote = document.getElementById("chartNote");

      // Show/hide empty state note
      if (chartNote) {
        chartNote.style.display = labels.length === 0 ? "block" : "none";
      }

      const colors = [
        "#7c5cfc", "#fc5c7d", "#36d399", "#ff6b6b", "#fbbf24",
        "#38bdf8", "#a78bfa", "#f472b6", "#34d399", "#fb923c"
      ];

      const ctx = document.getElementById("expenseChart").getContext("2d");

      // Destroy old chart instance before re-rendering
      if (this.pieChart) this.pieChart.destroy();

      this.pieChart = new Chart(ctx, {
        type: "doughnut",
        data: {
          labels,
          datasets: [{
            data,
            backgroundColor: colors.slice(0, labels.length),
            borderColor:     "rgba(26,26,36,0.8)",
            borderWidth:     3,
            hoverOffset:     8
          }]
        },
        options: {
          responsive:          true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                color:    "#888899",
                font:     { family: "'DM Sans'" },
                padding:  14,
                boxWidth: 12
              }
            },
            tooltip: {
              callbacks: {
                label: (ctx) => ` ${ctx.label}: ₹${parseFloat(ctx.raw).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`
              }
            }
          }
        }
      });
    } catch (err) {
      console.error("ChartManager: Error rendering pie chart →", err);
    }
  }

  // ── Bar Chart: Income vs Expense vs Balance ───────────────
  renderBarChart(income, expense, balance) {
    try {
      const ctx = document.getElementById("barChart").getContext("2d");

      // Destroy old chart instance before re-rendering
      if (this.barChart) this.barChart.destroy();

      this.barChart = new Chart(ctx, {
        type: "bar",
        data: {
          labels: ["Income", "Expense", "Net Balance"],
          datasets: [{
            label: "Amount (₹)",
            data: [income, expense, Math.abs(balance)],
            backgroundColor: [
              "rgba(54, 211, 153, 0.75)",
              "rgba(255, 107, 107, 0.75)",
              "rgba(124, 92, 252, 0.75)"
            ],
            borderColor: ["#36d399", "#ff6b6b", "#7c5cfc"],
            borderWidth:  2,
            borderRadius: 8
          }]
        },
        options: {
          responsive:          true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => ` ₹${parseFloat(ctx.raw).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`
              }
            }
          },
          scales: {
            x: {
              ticks: { color: "#888899", font: { family: "'DM Sans'" } },
              grid:  { color: "rgba(46,46,64,0.5)" }
            },
            y: {
              beginAtZero: true,
              ticks: {
                color: "#888899",
                font:  { family: "'DM Sans'" },
                callback: (v) => "₹" + v.toLocaleString("en-IN")
              },
              grid: { color: "rgba(46,46,64,0.5)" }
            }
          }
        }
      });
    } catch (err) {
      console.error("ChartManager: Error rendering bar chart →", err);
    }
  }
}