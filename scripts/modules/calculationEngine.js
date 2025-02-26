import { calculateImageDimensions, displayError } from "./dimensionsManager.js";

export function calculateBorders(state) {
	const {
		aspectRatio,
		paperWidth,
		paperHeight,
		minBorder,
		enableOffset,
		horizontalOffset,
		verticalOffset,
	} = state;

	if (!aspectRatio) return null;

	if (isNaN(minBorder) || minBorder < 0) {
		displayError("error: minimum border must be a positive number");
		return null;
	}

	if (minBorder >= Math.min(paperWidth, paperHeight) / 2) {
		displayError(
			"error: minimum border must be less than half the shortest side of the paper",
		);
		return null;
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

	let effectiveHorizontalOffset = 0;
	let effectiveVerticalOffset = 0;

	if (enableOffset) {
		effectiveHorizontalOffset = horizontalOffset;
		effectiveVerticalOffset = verticalOffset;

		borderWidth -= effectiveHorizontalOffset;
		borderHeight -= effectiveVerticalOffset;

		// Check if image exceeds paper boundaries
		if (
			borderWidth + imageWidth > paperWidth ||
			borderHeight + imageHeight > paperHeight ||
			borderWidth < 0 ||
			borderHeight < 0
		) {
			displayError(
				"error: offsets result in the image exceeding the paper boundaries",
			);
			return null;
		}
	}

	// Calculate easel blade positions
	const leftBlade = imageWidth + effectiveHorizontalOffset;
	const rightBlade = imageWidth - effectiveHorizontalOffset;
	const topBlade = imageHeight - effectiveVerticalOffset;
	const bottomBlade = imageHeight - effectiveVerticalOffset;

	return {
		imageWidth,
		imageHeight,
		borderWidth,
		borderHeight,
		leftBlade,
		rightBlade,
		topBlade,
		bottomBlade,
	};
}
