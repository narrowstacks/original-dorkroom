import { BLADE_THICKNESS } from "./config.js";

// Constants for blade styling
const BLADE_ADJUSTMENTS = {
	LEFT: 2,
	RIGHT: 2,
	TOP: 2,
	BOTTOM: 2,
};

export function updatePreview(
	paperWidth,
	paperHeight,
	imageWidth,
	imageHeight,
	orientation,
	offsets = { horizontal: 0, vertical: 0 },
) {
	const paperPreview = document.getElementById("paperPreview");
	const printPreviewContainer = document.getElementById(
		"printPreviewContainer",
	);
	const printPreview = document.getElementById("printPreview");
	const previewContainer = document.getElementById("previewContainer");

	if (
		!paperPreview ||
		!printPreviewContainer ||
		!printPreview ||
		!previewContainer
	)
		return;

	console.log("Updating preview with:", {
		paperWidth,
		paperHeight,
		imageWidth,
		imageHeight,
		orientation,
		offsets,
	});

	const [previewWidth, previewHeight] =
		orientation === "vertical"
			? [paperHeight, paperWidth]
			: [paperWidth, paperHeight];

	const isMobile = window.innerWidth <= 768;
	const maxWidth = isMobile
		? paperPreview.parentElement.clientWidth
		: paperPreview.parentElement.clientWidth;
	const maxHeight = isMobile ? 300 : paperPreview.parentElement.clientHeight;

	const scale = Math.min(maxWidth / previewWidth, maxHeight / previewHeight);

	// Update paper preview dimensions
	paperPreview.style.width = `${previewWidth * scale}px`;
	paperPreview.style.height = `${previewHeight * scale}px`;

	// Update print preview dimensions if we have image dimensions
	if (imageWidth !== null && imageHeight !== null) {
		const [printPreviewWidth, printPreviewHeight] =
			orientation === "vertical"
				? [imageHeight, imageWidth]
				: [imageWidth, imageHeight];

		printPreviewContainer.style.width = `${printPreviewWidth * scale}px`;
		printPreviewContainer.style.height = `${printPreviewHeight * scale}px`;
		printPreview.style.width = "100%";
		printPreview.style.height = "100%";

		// Apply offsets if they exist
		const scaledHorizontalOffset = offsets.horizontal * scale;
		const scaledVerticalOffset = offsets.vertical * scale;

		console.log("Applying scaled offsets:", {
			scaledHorizontalOffset,
			scaledVerticalOffset,
			scale,
		});

		printPreviewContainer.style.transform = `translate(${scaledHorizontalOffset}px, ${scaledVerticalOffset}px)`;
		previewContainer.hidden = false;

		// Update blade positions if they're visible
		const showBlades = document.getElementById("showBlades")?.checked;
		if (showBlades) {
			requestAnimationFrame(() => {
				updateBladePositions(
					scale,
					paperWidth,
					paperHeight,
					imageWidth,
					imageHeight,
					orientation,
					offsets,
				);
			});
		}
	} else {
		previewContainer.hidden = true;
	}
}

export function updateBladePositions(
	scale,
	paperWidth,
	paperHeight,
	imageWidth,
	imageHeight,
	orientation,
	offsets,
) {
	const paperPreview = document.getElementById("paperPreview");
	const printPreviewContainer = document.getElementById(
		"printPreviewContainer",
	);

	if (!paperPreview || !printPreviewContainer) return;

	console.log("Updating blade positions with:", {
		scale,
		paperWidth,
		paperHeight,
		imageWidth,
		imageHeight,
		orientation,
		offsets,
	});

	// Get the actual dimensions from the current display
	const previewWidth = parseFloat(paperPreview.style.width);
	const previewHeight = parseFloat(paperPreview.style.height);

	// Get the computed position of the print on the paper
	const rect = printPreviewContainer.getBoundingClientRect();
	const paperRect = paperPreview.getBoundingClientRect();

	// Calculate the positions of the print edges relative to the paper
	const leftPos = rect.left - paperRect.left;
	const rightPos = leftPos + imageWidth * scale;
	const topPos = rect.top - paperRect.top;
	const bottomPos = topPos + imageHeight * scale;

	console.log("Calculated blade positions:", {
		leftPos,
		rightPos,
		topPos,
		bottomPos,
	});

	// Position the blades with adjustments
	const blades = {
		left: document.getElementById("blade-left"),
		right: document.getElementById("blade-right"),
		top: document.getElementById("blade-top"),
		bottom: document.getElementById("blade-bottom"),
	};

	if (blades.left) {
		blades.left.style.left = `${leftPos - BLADE_THICKNESS - BLADE_ADJUSTMENTS.LEFT}px`;
		blades.left.style.height = `${previewHeight}px`;
		blades.left.style.width = `${BLADE_THICKNESS}px`;
	}

	if (blades.right) {
		blades.right.style.left = `${rightPos - BLADE_ADJUSTMENTS.RIGHT}px`;
		blades.right.style.height = `${previewHeight}px`;
		blades.right.style.width = `${BLADE_THICKNESS}px`;
	}

	if (blades.top) {
		blades.top.style.top = `${topPos - BLADE_THICKNESS - BLADE_ADJUSTMENTS.TOP}px`;
		blades.top.style.width = `${previewWidth}px`;
		blades.top.style.height = `${BLADE_THICKNESS}px`;
	}

	if (blades.bottom) {
		blades.bottom.style.top = `${bottomPos - BLADE_ADJUSTMENTS.BOTTOM}px`;
		blades.bottom.style.width = `${previewWidth}px`;
		blades.bottom.style.height = `${BLADE_THICKNESS}px`;
	}
}

export function toggleBlades() {
	const showBlades = document.getElementById("showBlades").checked;
	const paperPreview = document.getElementById("paperPreview");

	if (paperPreview) {
		paperPreview.classList.toggle("show-blades", showBlades);
	}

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
