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

export function initialize() {
	populateSelectElements();

	const aspectRatioSelect = document.getElementById("aspectRatio");

	state.aspectRatio = calculateAspectRatio(aspectRatioSelect.value);
	state.paperSize = document.getElementById("paperSize").value;
	const dimensions = getPaperDimensions(state.paperSize);
	state.paperWidth = dimensions[0];
	state.paperHeight = dimensions[1];

	document.getElementById("paperSize").selectedIndex = 3; // Select 8x10 by default
	updatePaperSize();

	addEventListeners();
}

export function addEventListeners() {
	const listeners = [
		{ id: "paperSize", event: "change", handler: updatePaperSize },
		{ id: "paperWidth", event: "input", handler: performCalculation },
		{ id: "paperHeight", event: "input", handler: performCalculation },
		{ id: "aspectRatio", event: "change", handler: updateAspectRatio },
		{ id: "customAspectWidth", event: "input", handler: performCalculation },
		{ id: "customAspectHeight", event: "input", handler: performCalculation },
		{ id: "minBorder", event: "input", handler: performCalculation },
		{ id: "enableOffset", event: "change", handler: toggleOffsets },
		{ id: "showBlades", event: "change", handler: handleBladesToggle },
	];

	listeners.forEach(({ id, event, handler }) => {
		document.getElementById(id)?.addEventListener(event, handler);
	});

	window.addEventListener("resize", performCalculation);
}

function handleBladesToggle() {
	toggleBlades();
	if (document.getElementById("showBlades").checked) {
		setTimeout(updateBladePositions, 0);
	}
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
