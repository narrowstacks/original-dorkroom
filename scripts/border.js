// Existing variables
let previewOrientation = "horizontal";
let storedOffsets = { horizontal: 0, vertical: 0 };
let offsetsInitialized = false;

// Add this new constant
const BLADE_THICKNESS = 25; // In pixels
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

function populateSelectElements() {
	const aspectRatioSelect = document.getElementById("aspectRatio");
	const paperSizeSelect = document.getElementById("paperSize");

	for (const [value, text] of Object.entries(aspectRatios)) {
		const option = new Option(text, value);
		aspectRatioSelect.add(option);
	}

	for (const [value, text] of Object.entries(paperSizes)) {
		const option = new Option(text, value);
		paperSizeSelect.add(option);
	}
}
document.addEventListener("DOMContentLoaded", initialize);

function initialize() {
	populateSelectElements();

	const aspectRatioSelect = document.getElementById("aspectRatio");

	aspectRatio = calculateAspectRatio(aspectRatioSelect.value);
	paperSize = document.getElementById("paperSize").value;
	paperDimensions = getPaperDimensions(paperSize);
	paperWidth = 0;
	paperHeight = 0;

	document.getElementById("paperSize").selectedIndex = 3;
	updatePaperSize();

	addEventListeners();
}
function addEventListeners() {
	const listeners = [
		{ id: "paperSize", event: "change", handler: updatePaperSize },
		{ id: "paperWidth", event: "input", handler: calculateBorders },
		{ id: "paperHeight", event: "input", handler: calculateBorders },
		{ id: "aspectRatio", event: "change", handler: updateAspectRatio },
		{ id: "customAspectWidth", event: "input", handler: calculateBorders },
		{ id: "customAspectHeight", event: "input", handler: calculateBorders },
		{ id: "minBorder", event: "input", handler: calculateBorders },
		{ id: "enableOffset", event: "change", handler: toggleOffsets },
		{ id: "showBlades", event: "change", handler: toggleBlades },
	];

	listeners.forEach(({ id, event, handler }) => {
		document.getElementById(id)?.addEventListener(event, handler);
	});
}
function toggleOffsets() {
	const enableOffset = document.getElementById("enableOffset").checked;
	const offsetInputs = document.getElementById("offsetInputs");

	if (enableOffset) {
		// Only set defaults the first time offsets are enabled
		if (!offsetsInitialized) {
			document.getElementById("horizontalOffset").value = 0;
			document.getElementById("verticalOffset").value = 0;
			offsetsInitialized = true; // Mark that the offsets have been initialized
		} else {
			// Restore previously stored offsets
			document.getElementById("horizontalOffset").value =
				storedOffsets.horizontal;
			document.getElementById("verticalOffset").value = storedOffsets.vertical;
		}
	} else {
		// Store current offset values
		storedOffsets.horizontal =
			document.getElementById("horizontalOffset").value;
		storedOffsets.vertical = document.getElementById("verticalOffset").value;
	}

	offsetInputs.style.display = enableOffset ? "block" : "none";

	// Recalculate borders to reflect the current state of offsets
	calculateBorders();
}

function getPaperDimensions(paperSize) {
	const dimensions = {
		"4x5": [5, 4],
		"4x6": [6, 5],
		"5x7": [7, 5],
		"8x10": [10, 8],
		"11x14": [14, 11],
		"16x20": [20, 16],
		"20x24": [24, 20],
		Custom: [null, null],
	};
	return dimensions[paperSize];
}

function updatePaperSize() {
	const paperSize = document.getElementById("paperSize").value;
	const customDimensions = document.getElementById("customDimensions");
	const dimensions = getPaperDimensions(paperSize);

	if (paperSize === "Custom") {
		customDimensions.style.display = "flex";
		document.getElementById("paperWidth").value = "";
		document.getElementById("paperHeight").value = "";
	} else {
		customDimensions.style.display = "none";
		document.getElementById("paperWidth").value = dimensions[0];
		document.getElementById("paperHeight").value = dimensions[1];
		calculateBorders();
	}
}
function setCustomSize() {
	document.getElementById("paperSize").value = "Custom";
	document.getElementById("customDimensions").style.display = "flex";
	calculateBorders();
}

function updateAspectRatio() {
	const aspectRatioElement = document.getElementById("aspectRatio");
	const customAspectRatio = document.getElementById("customAspectRatio");

	if (aspectRatioElement.value === "Custom") {
		customAspectRatio.style.display = "flex";

		// Set default values
		document.getElementById("customAspectWidth").value = "4";
		document.getElementById("customAspectHeight").value = "3";
	} else {
		customAspectRatio.style.display = "none";
	}

	aspectRatio = calculateAspectRatio(aspectRatioElement.value);
	calculateBorders(); // Ensure borders are recalculated with the updated aspect ratio
}
function setCustomAspectRatio() {
	document.getElementById("aspectRatio").value = "Custom";
	document.getElementById("customAspectRatio").style.display = "flex";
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
	document.getElementById("result").innerText = message;
	document.getElementById("previewContainer").style.display = "none";
}

function calculateBorders() {
	const aspectRatioValue = document.getElementById("aspectRatio").value;
	const aspectRatio = calculateAspectRatio(aspectRatioValue);
	if (!aspectRatio) return;

	const paperWidth = parseFloat(document.getElementById("paperWidth").value);
	const paperHeight = parseFloat(document.getElementById("paperHeight").value);
	const minBorder = parseFloat(document.getElementById("minBorder").value);

	if (isNaN(minBorder) || minBorder < 0) {
		displayError("error: minimum border must be a positive number");
		return;
	}

	if (minBorder >= Math.min(paperWidth, paperHeight) / 2) {
		displayError(
			"error: minimum border must be less than half the shortest side of the paper",
		);
		return;
	}

	const availableWidth = paperWidth - 2 * minBorder;
	const availableHeight = paperHeight - 2 * minBorder;

	const [imageWidth, imageHeight] = calculateImageDimensions(
		availableWidth,
		availableHeight,
		aspectRatio,
	);

	let borderWidth = (paperWidth - imageWidth) / 2;
	let borderHeight = (paperHeight - imageHeight) / 2;

	const enableOffset = document.getElementById("enableOffset").checked;
	let horizontalOffset = 0;
	let verticalOffset = 0;

	if (enableOffset) {
		horizontalOffset = parseFloat(
			document.getElementById("horizontalOffset").value,
		);
		verticalOffset = parseFloat(
			document.getElementById("verticalOffset").value,
		);

		borderWidth -= horizontalOffset;
		borderHeight -= verticalOffset;

		// Additional check to ensure that the image does not exceed the paper boundaries on the opposite sides
		if (
			borderWidth + imageWidth > paperWidth ||
			borderHeight + imageHeight > paperHeight ||
			borderWidth < 0 ||
			borderHeight < 0
		) {
			displayError(
				"error: offsets result in the image exceeding the paper boundaries",
			);
			return;
		}
	}

	// Calculate easel blade positions
	const leftBlade = imageWidth + horizontalOffset;
	const rightBlade = imageWidth - horizontalOffset;
	const topBlade = imageHeight - verticalOffset;
	const bottomBlade = imageHeight - verticalOffset;

	displayResult(
		imageWidth,
		imageHeight,
		borderWidth,
		borderHeight,
		leftBlade,
		rightBlade,
		topBlade,
		bottomBlade,
	);
	updatePreview(paperWidth, paperHeight, imageWidth, imageHeight);

	const showBlades = document.getElementById("showBlades")?.checked;
	if (showBlades) {
		// Use setTimeout to ensure the DOM has updated with the new dimensions
		setTimeout(updateBladePositions, 0);
	}
}
function calculateImageDimensions(
	availableWidth,
	availableHeight,
	aspectRatio,
) {
	if (availableWidth / aspectRatio <= availableHeight) {
		return [availableWidth, availableWidth / aspectRatio];
	} else {
		return [availableHeight * aspectRatio, availableHeight];
	}
}

function displayResult(
	imageWidth,
	imageHeight,
	borderWidth,
	borderHeight,
	leftBlade,
	rightBlade,
	topBlade,
	bottomBlade,
) {
	document.getElementById("result").innerText =
		`image dimensions: ${imageHeight.toFixed(2)} x ${imageWidth.toFixed(
			2,
		)} inches\n` +
		// `border height: ${borderHeight.toFixed(2)} inches\n` +
		// `border width: ${borderWidth.toFixed(2)} inches\n` +
		`left blade: ${leftBlade.toFixed(2)} inches\n` +
		`right blade: ${rightBlade.toFixed(2)} inches\n` +
		`top blade: ${topBlade.toFixed(2)} inches\n` +
		`bottom blade: ${bottomBlade.toFixed(2)} inches`;

	document.getElementById("previewContainer").style.display = "block";
}

function updatePreview(
	paperWidth = null,
	paperHeight = null,
	imageWidth = null,
	imageHeight = null,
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

		const enableOffset = document.getElementById("enableOffset").checked;
		if (enableOffset) {
			const horizontalOffset =
				parseFloat(document.getElementById("horizontalOffset").value) * scale;
			const verticalOffset =
				parseFloat(document.getElementById("verticalOffset").value) * scale;
			printPreviewContainer.style.transform = `translate(${horizontalOffset}px, ${verticalOffset}px)`;
		} else {
			printPreviewContainer.style.transform = "translate(0, 0)";
		}
	} else {
		printPreviewContainer.style.width = "0";
		printPreviewContainer.style.height = "0";
		printPreview.style.width = "0";
		printPreview.style.height = "0";
	}

	updateBladePositions();

	const showBlades = document.getElementById("showBlades")?.checked;
	if (showBlades) {
		// Use setTimeout to ensure the DOM has updated with the new dimensions
		setTimeout(updateBladePositions, 0);
	}
}
function toggleOrientation() {
	previewOrientation =
		previewOrientation === "horizontal" ? "vertical" : "horizontal";

	// Swap the offset values programmatically
	const horizontalOffset = parseFloat(
		document.getElementById("horizontalOffset").value,
	);
	const verticalOffset = parseFloat(
		document.getElementById("verticalOffset").value,
	);

	document.getElementById("horizontalOffset").value = verticalOffset;
	document.getElementById("verticalOffset").value = horizontalOffset;

	calculateBorders();

	const showBlades = document.getElementById("showBlades")?.checked;
	if (showBlades) {
		// Use setTimeout to ensure the DOM has updated with the new dimensions
		setTimeout(updateBladePositions, 0);
	}
}

function flipRatio() {
	const paperWidth = document.getElementById("paperWidth").value;
	document.getElementById("paperWidth").value =
		document.getElementById("paperHeight").value;
	document.getElementById("paperHeight").value = paperWidth;

	const horizontalOffset = document.getElementById("horizontalOffset").value;
	document.getElementById("horizontalOffset").value =
		document.getElementById("verticalOffset").value;
	document.getElementById("verticalOffset").value = horizontalOffset;

	toggleOrientation();
	calculateBorders();

	const showBlades = document.getElementById("showBlades")?.checked;
	if (showBlades) {
		// Use setTimeout to ensure the DOM has updated with the new dimensions
		setTimeout(updateBladePositions, 0);
	}
}
window.addEventListener("resize", calculateBorders);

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
function updateBladePositions() {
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

	// Position the blades at the edges of the print with precision adjustments
	// Add small positioning adjustments to fix the overlapping/gap issues

	const leftBlade = document.getElementById("blade-left");
	// Move left blade 1px further left to avoid overlap
	leftBlade.style.left =
		leftPos - BLADE_THICKNESS - LEFT_BLADE_ADJUSTMENT + "px";
	leftBlade.style.top = "0";
	leftBlade.style.height = paperHeight + "px";
	leftBlade.style.width = `${BLADE_THICKNESS}px`;

	const rightBlade = document.getElementById("blade-right");
	// Move right blade 1px to the left to close the gap
	rightBlade.style.left = rightPos - RIGHT_BLADE_ADJUSTMENT + "px";
	rightBlade.style.top = "0";
	rightBlade.style.height = paperHeight + "px";
	rightBlade.style.width = `${BLADE_THICKNESS}px`;

	const topBlade = document.getElementById("blade-top");
	topBlade.style.left = "0";
	// Move top blade 1px higher to avoid overlap
	topBlade.style.top = topPos - BLADE_THICKNESS - TOP_BLADE_ADJUSTMENT + "px";
	topBlade.style.width = paperWidth + "px";
	topBlade.style.height = `${BLADE_THICKNESS}px`;

	const bottomBlade = document.getElementById("blade-bottom");
	topBlade.style.left = "0";
	// Move bottom blade 1px up to close the gap
	bottomBlade.style.top = bottomPos - BOTTOM_BLADE_ADJUSTMENT + "px";
	bottomBlade.style.width = paperWidth + "px";
	bottomBlade.style.height = `${BLADE_THICKNESS}px`;
}
