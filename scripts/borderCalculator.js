// Main entry point for the border calculator
import { initialize } from "./modules/uiManager.js";
import { calculateBorders } from "./modules/calculationEngine.js"; // Adjust path if needed

// Initialize the application when DOM is fully loaded
document.addEventListener("DOMContentLoaded", initialize);

// Export functions that need to be accessible from HTML
import {
	toggleOrientation,
	flipRatio,
	setCustomSize,
	setCustomAspectRatio,
} from "./modules/uiManager.js";

// Make functions available globally for HTML onclick attributes
window.toggleOrientation = toggleOrientation;
window.flipRatio = flipRatio;
window.setCustomSize = setCustomSize;
window.setCustomAspectRatio = setCustomAspectRatio;
window.calculateBorders = calculateBorders;
