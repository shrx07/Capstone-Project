import { UIController } from "./UIController.js";
 
// Wait for the DOM to be fully loaded before initializing
document.addEventListener("DOMContentLoaded", () => {
  try {
    // Boot the app — UIController sets up all classes and events
    new UIController();
    console.log("MoneyMate App initialized successfully.");
  } catch (err) {
    console.error("App: Initialization failed →", err);
    alert("Failed to initialize the app. Please refresh the page.");
  }
});