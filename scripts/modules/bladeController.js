import {
	BLADE_THICKNESS,
	LEFT_BLADE_ADJUSTMENT,
	RIGHT_BLADE_ADJUSTMENT,
	TOP_BLADE_ADJUSTMENT,
	BOTTOM_BLADE_ADJUSTMENT,
} from "./config.js";

export function toggleBlades() {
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
	}
}

export function updateBladePositions() {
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

	// Position the blades with precision adjustments
	const leftBlade = document.getElementById("blade-left");
	leftBlade.style.left =
		leftPos - BLADE_THICKNESS - LEFT_BLADE_ADJUSTMENT + "px";
	leftBlade.style.top = "0";
	leftBlade.style.height = paperHeight + "px";
	leftBlade.style.width = `${BLADE_THICKNESS}px`;

	const rightBlade = document.getElementById("blade-right");
	rightBlade.style.left = rightPos - RIGHT_BLADE_ADJUSTMENT + "px";
	rightBlade.style.top = "0";
	rightBlade.style.height = paperHeight + "px";
	rightBlade.style.width = `${BLADE_THICKNESS}px`;

	const topBlade = document.getElementById("blade-top");
	topBlade.style.left = "0";
	topBlade.style.top = topPos - BLADE_THICKNESS - TOP_BLADE_ADJUSTMENT + "px";
	topBlade.style.width = paperWidth + "px";
	topBlade.style.height = `${BLADE_THICKNESS}px`;

	const bottomBlade = document.getElementById("blade-bottom");
	bottomBlade.style.left = "0";
	bottomBlade.style.top = bottomPos - BOTTOM_BLADE_ADJUSTMENT + "px";
	bottomBlade.style.width = paperWidth + "px";
	bottomBlade.style.height = `${BLADE_THICKNESS}px`;
}
