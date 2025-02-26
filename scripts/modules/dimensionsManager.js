import { paperDimensions } from "./config.js";

export function getPaperDimensions(paperSize) {
	return paperDimensions[paperSize];
}

export function calculateAspectRatio(aspectRatioValue) {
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

export function calculateImageDimensions(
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

export function displayError(message) {
	document.getElementById("result").innerText = message;
	document.getElementById("previewContainer").style.display = "none";
}
