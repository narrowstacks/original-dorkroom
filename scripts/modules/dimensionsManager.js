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
	// Don't hide the preview container anymore
	// Instead, trigger a recalculation with the restored values
	setTimeout(() => {
		const event = new Event("input");
		document.getElementById("horizontalOffset").dispatchEvent(event);
		document.getElementById("verticalOffset").dispatchEvent(event);
	}, 0);
}
