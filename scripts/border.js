import { BLADE_THICKNESS } from "./modules/config.js";

// State management
const state = {
	previewOrientation: "horizontal",
	storedOffsets: { horizontal: 0, vertical: 0 },
	offsetsInitialized: false,
	aspectRatio: null,
	paperSize: null,
	paperWidth: 0,
	paperHeight: 0,
};

// Constants
const LEFT_BLADE_ADJUSTMENT = 2; // Extra pixels to move left blade out
const RIGHT_BLADE_ADJUSTMENT = 2; // Pixels to move right blade in
const TOP_BLADE_ADJUSTMENT = 2; // Extra pixels to move top blade out
const BOTTOM_BLADE_ADJUSTMENT = 2; // Pixels to move bottom blade in

const aspectRatios = {
	"3/2": "35mm standard frame, 6x9 (2x3)",
	"65/24": "XPan Pano (65x24)",
	"6/4.5": "6x4.5",
	"1/1": "Square/6x6",
	"7/6": "6x7",
	"8/6": "6x8",
	"5/4": "4x5",
	"7/5": "5x7",
	"4/3": "4x3",
	Custom: "Custom",
};

const paperSizes = {
	"4x5": "4x5",
	"4x6": "4x6 (postcard)",
	"5x7": "5x7",
	"8x10": "8x10",
	"11x14": "11x14",
	"16x20": "16x20",
	"20x24": "20x24",
	Custom: "Custom",
};

function initialize() {
	populateSelectElements();
	setupInitialState();
	addEventListeners();
	calculateBorders();
}

function setupInitialState() {
	const aspectRatioSelect = document.getElementById("aspectRatio");
	state.aspectRatio = calculateAspectRatio(aspectRatioSelect.value);
	state.paperSize = document.getElementById("paperSize").value;

	// Default to 8x10 paper size
	document.getElementById("paperSize").selectedIndex = 3;

	// Default to 3:2 aspect ratio
	document.getElementById("aspectRatio").value = "3/2";

	// Ensure all custom input sections are hidden initially
	document.getElementById("customAspectRatio").hidden = true;
	document.getElementById("customDimensions").hidden = true;
	document.getElementById("offsetInputs").hidden = true;

	updatePaperSize();
}

function addEventListeners() {
	// Debounce utility function
	function debounce(func, wait) {
		let timeout;
		return function executedFunction(...args) {
			const later = () => {
				clearTimeout(timeout);
				func(...args);
			};
			clearTimeout(timeout);
			timeout = setTimeout(later, wait);
		};
	}

	// Base event listeners
	const listeners = [
		{ id: "paperSize", event: "change", handler: updatePaperSize },
		{ id: "aspectRatio", event: "change", handler: updateAspectRatio },
		{ id: "enableOffsets", event: "change", handler: toggleOffsets },
		{ id: "showBlades", event: "change", handler: toggleBlades },
	];

	// Add base listeners
	listeners.forEach(({ id, event, handler }) => {
		const element = document.getElementById(id);
		if (element) {
			element.addEventListener(event, handler);
		}
	});

	// Add debounced listeners for numeric inputs
	const debouncedCalculate = debounce(calculateBorders, 100);
	const numericInputs = [
		"paperWidth",
		"paperHeight",
		"customAspectWidth",
		"customAspectHeight",
		"minBorder",
		"horizontalOffset",
		"verticalOffset",
	];

	numericInputs.forEach((id) => {
		const element = document.getElementById(id);
		if (element) {
			element.addEventListener("input", () => {
				// For paper dimensions, update state immediately
				if (id === "paperWidth" || id === "paperHeight") {
					state.paperWidth = parseFloat(
						document.getElementById("paperWidth").value,
					);
					state.paperHeight = parseFloat(
						document.getElementById("paperHeight").value,
					);
				}
				// For aspect ratio, update state immediately
				if (id === "customAspectWidth" || id === "customAspectHeight") {
					state.aspectRatio = calculateAspectRatio("Custom");
				}
				debouncedCalculate();
			});
		}
	});

	// Add window resize handler
	window.addEventListener("resize", debounce(calculateBorders, 250));
}

function toggleOffsets() {
	const offsetsEnabled = document.getElementById("enableOffsets").checked;
	const offsetContainer = document.getElementById("offsetContainer");
	const horizontalInput = document.getElementById("horizontalOffset");
	const verticalInput = document.getElementById("verticalOffset");

	offsetContainer.hidden = !offsetsEnabled;

	if (offsetsEnabled) {
		// Restore stored offset values if they exist
		if (state.storedOffsets) {
			horizontalInput.value = state.storedOffsets.horizontal || 0;
			verticalInput.value = state.storedOffsets.vertical || 0;
		} else {
			horizontalInput.value = "0";
			verticalInput.value = "0";
		}
	} else {
		// Store current offset values before disabling
		state.storedOffsets = {
			horizontal: parseFloat(horizontalInput.value) || 0,
			vertical: parseFloat(verticalInput.value) || 0,
		};
		// Reset offset inputs
		horizontalInput.value = "0";
		verticalInput.value = "0";
	}

	// Always recalculate after toggling
	console.log("Toggling offsets");
	calculateBorders();
}

function populateSelectElements() {
	const aspectRatioSelect = document.getElementById("aspectRatio");
	const paperSizeSelect = document.getElementById("paperSize");

	Object.entries(aspectRatios).forEach(([value, text]) => {
		aspectRatioSelect.add(new Option(text, value));
	});

	Object.entries(paperSizes).forEach(([value, text]) => {
		paperSizeSelect.add(new Option(text, value));
	});
}

function getPaperDimensions(paperSize) {
	const dimensions = {
		"4x5": [5, 4],
		"4x6": [6, 4],
		"5x7": [7, 5],
		"8x10": [10, 8],
		"11x14": [14, 11],
		"16x20": [20, 16],
		"20x24": [24, 20],
		Custom: [null, null],
	};
	return dimensions[paperSize] || [null, null];
}

function updatePaperSize() {
	const paperSize = document.getElementById("paperSize").value;
	const customDimensions = document.getElementById("customDimensions");
	const dimensions = getPaperDimensions(paperSize);
	const paperWidthInput = document.getElementById("paperWidth");
	const paperHeightInput = document.getElementById("paperHeight");

	if (paperSize === "Custom") {
		customDimensions.hidden = false;
		// Keep existing values if they exist, otherwise clear
		if (!paperWidthInput.value && !paperHeightInput.value) {
			paperWidthInput.value = "";
			paperHeightInput.value = "";
		}
	} else {
		customDimensions.hidden = true;
		paperWidthInput.value = dimensions[0];
		paperHeightInput.value = dimensions[1];
	}

	// Update state
	state.paperSize = paperSize;
	state.paperWidth = parseFloat(paperWidthInput.value) || 0;
	state.paperHeight = parseFloat(paperHeightInput.value) || 0;

	calculateBorders();
}

function setCustomSize() {
	document.getElementById("paperSize").value = "Custom";
	document.getElementById("customDimensions").hidden = false;
	calculateBorders();
}

function updateAspectRatio() {
	const aspectRatioElement = document.getElementById("aspectRatio");
	const customAspectRatio = document.getElementById("customAspectRatio");
	const customWidthInput = document.getElementById("customAspectWidth");
	const customHeightInput = document.getElementById("customAspectHeight");

	if (aspectRatioElement.value === "Custom") {
		customAspectRatio.hidden = false;
		// Keep existing values if they exist, otherwise set defaults
		if (!customWidthInput.value && !customHeightInput.value) {
			customWidthInput.value = "4";
			customHeightInput.value = "3";
		}
	} else {
		customAspectRatio.hidden = true;
	}

	// Update state
	state.aspectRatio = calculateAspectRatio(aspectRatioElement.value);

	// Always calculate borders after aspect ratio changes
	calculateBorders();
}

function setCustomAspectRatio() {
	document.getElementById("aspectRatio").value = "Custom";
	document.getElementById("customAspectRatio").hidden = false;
	calculateBorders();
}

function calculateAspectRatio(aspectRatioValue) {
	if (aspectRatioValue === "Custom") {
		const customWidth = parseFloat(
			document.getElementById("customAspectWidth").value,
		);
		const customHeight = parseFloat(
			document.getElementById("customAspectHeight").value,
		);

		if (
			isNaN(customWidth) ||
			isNaN(customHeight) ||
			customWidth <= 0 ||
			customHeight <= 0
		) {
			displayError(
				"error: custom aspect ratio dimensions must be positive numbers",
			);
			return null;
		}
		return customWidth / customHeight;
	}
	return eval(aspectRatioValue);
}

function displayError(message) {
	const resultElement = document.getElementById("result");
	const previewContainer = document.getElementById("previewContainer");

	if (resultElement) resultElement.innerText = message;
	if (previewContainer) previewContainer.style.display = "none";
}

function calculateBorders() {
	const minBorder = parseFloat(document.getElementById("minBorder").value);
	if (isNaN(minBorder) || minBorder < 0) {
		displayError("Please enter a valid minimum border size");
		return;
	}

	const paperSize = document.getElementById("paperSize").value;
	const [width, height] = getPaperDimensions(paperSize);
	const paperWidth =
		paperSize === "Custom"
			? parseFloat(document.getElementById("paperWidth").value)
			: width;
	const paperHeight =
		paperSize === "Custom"
			? parseFloat(document.getElementById("paperHeight").value)
			: height;

	if (!paperWidth || !paperHeight) {
		displayError("Please enter valid paper dimensions");
		return;
	}

	const aspectRatio = calculateAspectRatio();
	if (!aspectRatio) return;

	// Get offset values
	const offsetsEnabled = document.getElementById("enableOffsets").checked;
	const horizontalOffset = offsetsEnabled
		? parseFloat(document.getElementById("horizontalOffset").value) || 0
		: 0;
	const verticalOffset = offsetsEnabled
		? parseFloat(document.getElementById("verticalOffset").value) || 0
		: 0;

	console.log("Calculating borders with:", {
		offsetsEnabled,
		horizontalOffset,
		verticalOffset,
		paperWidth,
		paperHeight,
		aspectRatio,
		minBorder,
	});

	try {
		const result = calculateBorders({
			paperWidth,
			paperHeight,
			aspectRatio,
			minBorder,
			enableOffset: offsetsEnabled,
			horizontalOffset,
			verticalOffset,
		});

		if (!result) {
			return;
		}

		console.log("Calculation result:", result);

		displayResult(result);
		updatePreview(
			paperWidth,
			paperHeight,
			result.imageWidth,
			result.imageHeight,
			state.previewOrientation,
			{
				horizontal: result.effectiveHorizontalOffset,
				vertical: result.effectiveVerticalOffset,
			},
		);
	} catch (error) {
		console.error("Border calculation error:", error);
		displayError(error.message);
	}
}

function displayResult(result) {
	const {
		imageWidth,
		imageHeight,
		leftBlade,
		rightBlade,
		topBlade,
		bottomBlade,
	} = result;

	document.getElementById("result").innerText =
		`image dimensions: ${imageHeight.toFixed(2)} x ${imageWidth.toFixed(2)} inches\n` +
		`left blade: ${leftBlade.toFixed(2)} inches\n` +
		`right blade: ${rightBlade.toFixed(2)} inches\n` +
		`top blade: ${topBlade.toFixed(2)} inches\n` +
		`bottom blade: ${bottomBlade.toFixed(2)} inches`;

	document.getElementById("previewContainer").hidden = false;
}

function updatePreview(
	paperWidth = null,
	paperHeight = null,
	imageWidth = null,
	imageHeight = null,
	previewOrientation = null,
	offset = null,
) {
	const paperPreview = document.getElementById("paperPreview");
	const printPreviewContainer = document.getElementById(
		"printPreviewContainer",
	);
	const printPreview = document.getElementById("printPreview");

	paperWidth =
		paperWidth !== null
			? paperWidth
			: parseFloat(document.getElementById("paperWidth").value);
	paperHeight =
		paperHeight !== null
			? paperHeight
			: parseFloat(document.getElementById("paperHeight").value);

	const [previewWidth, previewHeight] =
		previewOrientation === "vertical"
			? [paperHeight, paperWidth]
			: [paperWidth, paperHeight];

	const isMobile = window.innerWidth <= 768;
	const maxWidth = isMobile
		? paperPreview.parentElement.clientWidth
		: paperPreview.parentElement.clientWidth;
	const maxHeight = isMobile ? 300 : paperPreview.parentElement.clientHeight;

	const scale = Math.min(maxWidth / previewWidth, maxHeight / previewHeight);

	paperPreview.style.width = `${previewWidth * scale}px`;
	paperPreview.style.height = `${previewHeight * scale}px`;

	if (imageWidth !== null && imageHeight !== null) {
		const [printPreviewWidth, printPreviewHeight] =
			previewOrientation === "vertical"
				? [imageHeight, imageWidth]
				: [imageWidth, imageHeight];

		printPreviewContainer.style.width = `${printPreviewWidth * scale}px`;
		printPreviewContainer.style.height = `${printPreviewHeight * scale}px`;
		printPreview.style.width = "100%";
		printPreview.style.height = "100%";

		if (offset) {
			const { horizontal, vertical } = offset;
			const transformValue = `translate(${horizontal * scale}px, ${vertical * scale}px)`;
			printPreviewContainer.style.transform = transformValue;
		} else {
			printPreviewContainer.style.transform = "translate(0, 0)";
		}

		// Force a reflow to ensure transform is applied
		printPreviewContainer.offsetHeight;

		// Update blade positions synchronously
		const showBlades = document.getElementById("showBlades")?.checked;
		if (showBlades) {
			updateBladePositions(true);
		}
	} else {
		printPreviewContainer.style.width = "0";
		printPreviewContainer.style.height = "0";
		printPreview.style.width = "0";
		printPreview.style.height = "0";
	}
}

function toggleOrientation() {
	state.previewOrientation =
		state.previewOrientation === "horizontal" ? "vertical" : "horizontal";

	// Swap offset values
	const horizontalInput = document.getElementById("horizontalOffset");
	const verticalInput = document.getElementById("verticalOffset");
	const tempOffset = horizontalInput.value;

	horizontalInput.value = verticalInput.value;
	verticalInput.value = tempOffset;

	calculateBorders();
}

function flipRatio() {
	// Swap paper dimensions
	const paperWidthInput = document.getElementById("paperWidth");
	const paperHeightInput = document.getElementById("paperHeight");
	const tempWidth = paperWidthInput.value;

	paperWidthInput.value = paperHeightInput.value;
	paperHeightInput.value = tempWidth;

	// Swap offset values
	const horizontalInput = document.getElementById("horizontalOffset");
	const verticalInput = document.getElementById("verticalOffset");
	const tempOffset = horizontalInput.value;

	horizontalInput.value = verticalInput.value;
	verticalInput.value = tempOffset;

	toggleOrientation();
}

function toggleBlades() {
	const showBlades = document.getElementById("showBlades").checked;

	// Toggle visibility of blade elements
	const blades = document.querySelectorAll(".blade");
	blades.forEach((blade) => {
		blade.style.display = showBlades ? "block" : "none";
	});

	// Set initial blade thickness if showing
	if (showBlades) {
		const verticalBlades = document.querySelectorAll(".blade-vertical");
		const horizontalBlades = document.querySelectorAll(".blade-horizontal");

		verticalBlades.forEach((blade) => {
			blade.style.width = `${BLADE_THICKNESS}px`;
		});

		horizontalBlades.forEach((blade) => {
			blade.style.height = `${BLADE_THICKNESS}px`;
		});

		updateBladePositions();
	}
}

function updateBladePositions(immediate = false) {
	const showBlades = document.getElementById("showBlades")?.checked;
	if (!showBlades) return;

	const paperPreview = document.getElementById("paperPreview");
	const printPreviewContainer = document.getElementById(
		"printPreviewContainer",
	);

	// Get the actual dimensions from the current display
	const paperWidth = parseFloat(paperPreview.style.width);
	const paperHeight = parseFloat(paperPreview.style.height);
	const printWidth = parseFloat(printPreviewContainer.style.width);
	const printHeight = parseFloat(printPreviewContainer.style.height);

	// Get the computed position of the print on the paper
	const rect = printPreviewContainer.getBoundingClientRect();
	const paperRect = paperPreview.getBoundingClientRect();

	// Calculate the positions of the print edges relative to the paper
	const leftPos = rect.left - paperRect.left;
	const rightPos = leftPos + printWidth;
	const topPos = rect.top - paperRect.top;
	const bottomPos = topPos + printHeight;

	const updateBlade = (blade, props) => {
		Object.entries(props).forEach(([key, value]) => {
			blade.style[key] = typeof value === "number" ? `${value}px` : value;
		});
	};

	// Position the blades at the edges of the print with precision adjustments
	updateBlade(document.getElementById("blade-left"), {
		left: leftPos - BLADE_THICKNESS - LEFT_BLADE_ADJUSTMENT,
		top: 0,
		height: paperHeight,
		width: BLADE_THICKNESS,
	});

	updateBlade(document.getElementById("blade-right"), {
		left: rightPos - RIGHT_BLADE_ADJUSTMENT,
		top: 0,
		height: paperHeight,
		width: BLADE_THICKNESS,
	});

	updateBlade(document.getElementById("blade-top"), {
		left: 0,
		top: topPos - BLADE_THICKNESS - TOP_BLADE_ADJUSTMENT,
		width: paperWidth,
		height: BLADE_THICKNESS,
	});

	updateBlade(document.getElementById("blade-bottom"), {
		left: 0,
		top: bottomPos - BOTTOM_BLADE_ADJUSTMENT,
		width: paperWidth,
		height: BLADE_THICKNESS,
	});

	// Force a reflow to ensure blade positions are updated
	if (immediate) {
		document.getElementById("blade-left").offsetHeight;
		document.getElementById("blade-right").offsetHeight;
		document.getElementById("blade-top").offsetHeight;
		document.getElementById("blade-bottom").offsetHeight;
	}
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", initialize);
