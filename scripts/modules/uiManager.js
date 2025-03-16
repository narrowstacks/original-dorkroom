import { aspectRatios, paperSizes } from "./config.js";
import {
	getPaperDimensions,
	calculateAspectRatio,
} from "./dimensionsManager.js";
import { calculateBorders } from "./calculationEngine.js";
import { displayResult, updatePreview } from "./previewRenderer.js";
import { toggleBlades, updateBladePositions } from "./bladeController.js";

// Application state
const state = {
	previewOrientation: "horizontal",
	storedOffsets: { horizontal: 0, vertical: 0 },
	offsetsInitialized: false,
	aspectRatio: null,
	paperSize: null,
	paperWidth: 0,
	paperHeight: 0,
	minBorder: 0,
	enableOffset: false,
	horizontalOffset: 0,
	verticalOffset: 0,
};

export function populateSelectElements() {
	const aspectRatioSelect = document.getElementById("aspectRatio");
	const paperSizeSelect = document.getElementById("paperSize");

	// Clear existing options
	aspectRatioSelect.innerHTML = "";
	paperSizeSelect.innerHTML = "";

	for (const [value, text] of Object.entries(aspectRatios)) {
		const option = new Option(text, value);
		aspectRatioSelect.add(option);
	}

	for (const [value, text] of Object.entries(paperSizes)) {
		const option = new Option(text, value);
		paperSizeSelect.add(option);
	}
}

// Save all settings to localStorage
function saveSettings() {
	const settings = {
		aspectRatio: document.getElementById("aspectRatio").value,
		paperSize: document.getElementById("paperSize").value,
		paperWidth: document.getElementById("paperWidth").value,
		paperHeight: document.getElementById("paperHeight").value,
		customAspectWidth: document.getElementById("customAspectWidth").value,
		customAspectHeight: document.getElementById("customAspectHeight").value,
		minBorder: document.getElementById("minBorder").value,
		enableOffset: document.getElementById("enableOffset").checked,
		horizontalOffset: document.getElementById("horizontalOffset").value,
		verticalOffset: document.getElementById("verticalOffset").value,
		showBlades: document.getElementById("showBlades").checked,
		previewOrientation: state.previewOrientation,
	};
	localStorage.setItem("borderCalculatorSettings", JSON.stringify(settings));
}

// Reset all settings to defaults
function resetSettings() {
	localStorage.removeItem("borderCalculatorSettings");
	localStorage.removeItem("showBlades");

	// Reset to defaults
	document.getElementById("aspectRatio").value = "3/2";
	document.getElementById("paperSize").selectedIndex = 3; // 8x10
	document.getElementById("minBorder").value = "0.5";
	document.getElementById("enableOffset").checked = false;
	document.getElementById("horizontalOffset").value = "0";
	document.getElementById("verticalOffset").value = "0";
	document.getElementById("showBlades").checked = false;
	state.previewOrientation = "horizontal";

	// Reset custom inputs
	document.getElementById("customAspectWidth").value = "4";
	document.getElementById("customAspectHeight").value = "3";
	document.getElementById("paperWidth").value = "";
	document.getElementById("paperHeight").value = "";

	// Hide optional sections
	document.getElementById("customDimensions").style.display = "none";
	document.getElementById("customAspectRatio").style.display = "none";
	document.getElementById("offsetInputs").style.display = "none";

	// Update UI and calculations
	toggleBlades();
	updatePaperSize();
	performCalculation();
}

export function initialize() {
	populateSelectElements();

	// Try to restore saved settings
	const savedSettings = localStorage.getItem("borderCalculatorSettings");
	if (savedSettings) {
		const settings = JSON.parse(savedSettings);

		// Restore basic settings
		document.getElementById("aspectRatio").value = settings.aspectRatio;
		document.getElementById("paperSize").value = settings.paperSize;
		document.getElementById("minBorder").value = settings.minBorder;
		document.getElementById("enableOffset").checked = settings.enableOffset;
		document.getElementById("horizontalOffset").value =
			settings.horizontalOffset;
		document.getElementById("verticalOffset").value = settings.verticalOffset;
		document.getElementById("showBlades").checked = settings.showBlades;
		state.previewOrientation = settings.previewOrientation;

		// Handle custom values if present
		if (settings.paperSize === "Custom") {
			document.getElementById("paperWidth").value = settings.paperWidth;
			document.getElementById("paperHeight").value = settings.paperHeight;
			document.getElementById("customDimensions").style.display = "flex";
		}

		if (settings.aspectRatio === "Custom") {
			document.getElementById("customAspectWidth").value =
				settings.customAspectWidth;
			document.getElementById("customAspectHeight").value =
				settings.customAspectHeight;
			document.getElementById("customAspectRatio").style.display = "flex";
		}

		// Show/hide offset inputs
		document.getElementById("offsetInputs").style.display =
			settings.enableOffset ? "block" : "none";
	} else {
		// Set defaults if no saved settings
		document.getElementById("paperSize").selectedIndex = 3; // Select 8x10 by default
		document.getElementById("minBorder").value = "0.5";
		document.getElementById("customAspectRatio").style.display = "none"; // Hide custom aspect ratio section
	}

	// Update state and UI
	updateStateFromForm();
	toggleBlades();
	updatePaperSize();
	performCalculation();

	addEventListeners();
}

export function addEventListeners() {
	const listeners = [
		{ id: "paperSize", event: "change", handler: updatePaperSizeAndSave },
		{ id: "paperWidth", event: "input", handler: performCalculationAndSave },
		{ id: "paperHeight", event: "input", handler: performCalculationAndSave },
		{ id: "aspectRatio", event: "change", handler: updateAspectRatioAndSave },
		{
			id: "customAspectWidth",
			event: "input",
			handler: performCalculationAndSave,
		},
		{
			id: "customAspectHeight",
			event: "input",
			handler: performCalculationAndSave,
		},
		{ id: "minBorder", event: "input", handler: performCalculationAndSave },
		{ id: "enableOffset", event: "change", handler: toggleOffsetsAndSave },
		{
			id: "horizontalOffset",
			event: "input",
			handler: performCalculationAndSave,
		},
		{
			id: "verticalOffset",
			event: "input",
			handler: performCalculationAndSave,
		},
		{ id: "showBlades", event: "change", handler: handleBladesToggle },
		{ id: "resetSettings", event: "click", handler: resetSettings },
	];

	listeners.forEach(({ id, event, handler }) => {
		document.getElementById(id)?.addEventListener(event, handler);
	});

	window.addEventListener("resize", performCalculation);
}

// Wrapper functions to save settings after actions
function updatePaperSizeAndSave() {
	updatePaperSize();
	saveSettings();
}

function updateAspectRatioAndSave() {
	updateAspectRatio();
	saveSettings();
}

function toggleOffsetsAndSave() {
	toggleOffsets();
	saveSettings();
}

function performCalculationAndSave() {
	performCalculation();
	saveSettings();
}

function handleBladesToggle() {
	const showBlades = document.getElementById("showBlades").checked;
	toggleBlades();
	if (showBlades) {
		setTimeout(updateBladePositions, 0);
	}
	saveSettings();
}

export function toggleOffsets() {
	state.enableOffset = document.getElementById("enableOffset").checked;
	const offsetInputs = document.getElementById("offsetInputs");

	if (state.enableOffset) {
		// Only set defaults the first time offsets are enabled
		if (!state.offsetsInitialized) {
			document.getElementById("horizontalOffset").value = 0;
			document.getElementById("verticalOffset").value = 0;
			state.offsetsInitialized = true;
		} else {
			// Restore previously stored offsets
			document.getElementById("horizontalOffset").value =
				state.storedOffsets.horizontal;
			document.getElementById("verticalOffset").value =
				state.storedOffsets.vertical;
		}
	} else {
		// Store current offset values
		state.storedOffsets.horizontal =
			document.getElementById("horizontalOffset").value;
		state.storedOffsets.vertical =
			document.getElementById("verticalOffset").value;
	}

	offsetInputs.style.display = state.enableOffset ? "block" : "none";
	performCalculation();
}

export function updatePaperSize() {
	state.paperSize = document.getElementById("paperSize").value;
	const customDimensions = document.getElementById("customDimensions");
	const dimensions = getPaperDimensions(state.paperSize);

	if (state.paperSize === "Custom") {
		customDimensions.style.display = "flex";
		document.getElementById("paperWidth").value = "";
		document.getElementById("paperHeight").value = "";
	} else {
		customDimensions.style.display = "none";
		document.getElementById("paperWidth").value = dimensions[0];
		document.getElementById("paperHeight").value = dimensions[1];
		performCalculation();
	}
}

export function setCustomSize() {
	document.getElementById("paperSize").value = "Custom";
	document.getElementById("customDimensions").style.display = "flex";
	performCalculation();
}

export function updateAspectRatio() {
	const aspectRatioElement = document.getElementById("aspectRatio");
	const customAspectRatio = document.getElementById("customAspectRatio");

	if (aspectRatioElement.value === "Custom") {
		customAspectRatio.style.display = "flex";
		document.getElementById("customAspectWidth").value = "4";
		document.getElementById("customAspectHeight").value = "3";
	} else {
		customAspectRatio.style.display = "none";
	}

	state.aspectRatio = calculateAspectRatio(aspectRatioElement.value);
	performCalculation();
}

export function setCustomAspectRatio() {
	document.getElementById("aspectRatio").value = "Custom";
	document.getElementById("customAspectRatio").style.display = "flex";
	performCalculation();
}

export function toggleOrientation() {
	state.previewOrientation =
		state.previewOrientation === "horizontal" ? "vertical" : "horizontal";

	// Swap the offset values
	const horizontalOffset = parseFloat(
		document.getElementById("horizontalOffset").value,
	);
	const verticalOffset = parseFloat(
		document.getElementById("verticalOffset").value,
	);

	document.getElementById("horizontalOffset").value = verticalOffset;
	document.getElementById("verticalOffset").value = horizontalOffset;

	performCalculation();
	saveSettings();
}

export function flipRatio() {
	const paperWidth = document.getElementById("paperWidth").value;
	document.getElementById("paperWidth").value =
		document.getElementById("paperHeight").value;
	document.getElementById("paperHeight").value = paperWidth;

	const horizontalOffset = document.getElementById("horizontalOffset").value;
	document.getElementById("horizontalOffset").value =
		document.getElementById("verticalOffset").value;
	document.getElementById("verticalOffset").value = horizontalOffset;

	toggleOrientation();
	performCalculation();
}

export function performCalculation() {
	// Update state from form
	updateStateFromForm();

	// Calculate borders based on current state
	const results = calculateBorders(state);

	if (results) {
		displayResult(results);
		updatePreview(
			state,
			state.paperWidth,
			state.paperHeight,
			results.imageWidth,
			results.imageHeight,
		);

		const showBlades = document.getElementById("showBlades")?.checked;
		if (showBlades) {
			setTimeout(updateBladePositions, 0);
		}
	}
}

function updateStateFromForm() {
	state.paperWidth = parseFloat(document.getElementById("paperWidth").value);
	state.paperHeight = parseFloat(document.getElementById("paperHeight").value);
	state.minBorder = parseFloat(document.getElementById("minBorder").value);
	state.aspectRatio = calculateAspectRatio(
		document.getElementById("aspectRatio").value,
	);
	state.enableOffset = document.getElementById("enableOffset").checked;

	if (state.enableOffset) {
		state.horizontalOffset = parseFloat(
			document.getElementById("horizontalOffset").value,
		);
		state.verticalOffset = parseFloat(
			document.getElementById("verticalOffset").value,
		);
	} else {
		state.horizontalOffset = 0;
		state.verticalOffset = 0;
	}
}
