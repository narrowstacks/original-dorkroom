import { calculateImageDimensions, displayError } from "./dimensionsManager.js";

export function calculateBorders(state) {
	const {
		aspectRatio,
		paperWidth,
		paperHeight,
		minBorder,
		enableOffset,
		horizontalOffset = 0,
		verticalOffset = 0,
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

	// Calculate base borders without offsets
	const baseHorizontalBorder = (paperWidth - imageWidth) / 2;
	const baseVerticalBorder = (paperHeight - imageHeight) / 2;

	// Initialize effective borders with base values
	let leftBorder = baseHorizontalBorder;
	let rightBorder = baseHorizontalBorder;
	let topBorder = baseVerticalBorder;
	let bottomBorder = baseVerticalBorder;

	let effectiveHorizontalOffset = 0;
	let effectiveVerticalOffset = 0;

	// Apply offsets if enabled
	if (enableOffset) {
		effectiveHorizontalOffset = horizontalOffset;
		effectiveVerticalOffset = verticalOffset;

		console.log("Applying offsets:", {
			horizontalOffset,
			verticalOffset,
			baseHorizontalBorder,
			baseVerticalBorder,
		});

		const proposedLeftBorder = baseHorizontalBorder - effectiveHorizontalOffset;
		const proposedRightBorder =
			baseHorizontalBorder + effectiveHorizontalOffset;
		const proposedTopBorder = baseVerticalBorder - effectiveVerticalOffset;
		const proposedBottomBorder = baseVerticalBorder + effectiveVerticalOffset;

		// Validate borders
		if (
			proposedLeftBorder < 0 ||
			proposedRightBorder < 0 ||
			proposedTopBorder < 0 ||
			proposedBottomBorder < 0
		) {
			displayError("error: offsets would result in borders less than 0");
			// Restore the last valid values from the UI
			document.getElementById("horizontalOffset").value =
				state.storedOffsets?.horizontal || 0;
			document.getElementById("verticalOffset").value =
				state.storedOffsets?.vertical || 0;

			// Recalculate with the restored values
			effectiveHorizontalOffset = state.storedOffsets?.horizontal || 0;
			effectiveVerticalOffset = state.storedOffsets?.vertical || 0;

			leftBorder = baseHorizontalBorder - effectiveHorizontalOffset;
			rightBorder = baseHorizontalBorder + effectiveHorizontalOffset;
			topBorder = baseVerticalBorder - effectiveVerticalOffset;
			bottomBorder = baseVerticalBorder + effectiveVerticalOffset;
		} else {
			// If we get here, the offsets are valid, so store them
			state.storedOffsets = {
				horizontal: effectiveHorizontalOffset,
				vertical: effectiveVerticalOffset,
			};

			leftBorder = proposedLeftBorder;
			rightBorder = proposedRightBorder;
			topBorder = proposedTopBorder;
			bottomBorder = proposedBottomBorder;
		}

		if (
			leftBorder + rightBorder + imageWidth > paperWidth ||
			topBorder + bottomBorder + imageHeight > paperHeight
		) {
			displayError(
				"error: offsets result in the image exceeding the paper boundaries",
			);
			// Restore the last valid values from the UI
			document.getElementById("horizontalOffset").value =
				state.storedOffsets?.horizontal || 0;
			document.getElementById("verticalOffset").value =
				state.storedOffsets?.vertical || 0;

			// Recalculate with the restored values
			effectiveHorizontalOffset = state.storedOffsets?.horizontal || 0;
			effectiveVerticalOffset = state.storedOffsets?.vertical || 0;

			leftBorder = baseHorizontalBorder - effectiveHorizontalOffset;
			rightBorder = baseHorizontalBorder + effectiveHorizontalOffset;
			topBorder = baseVerticalBorder - effectiveVerticalOffset;
			bottomBorder = baseVerticalBorder + effectiveVerticalOffset;
		}
	}

	console.log("Final border calculations:", {
		leftBorder,
		rightBorder,
		topBorder,
		bottomBorder,
		imageWidth,
		imageHeight,
		effectiveHorizontalOffset,
		effectiveVerticalOffset,
	});

	return {
		imageWidth,
		imageHeight,
		borderWidth: leftBorder,
		borderHeight: topBorder,
		leftBlade: leftBorder,
		rightBlade: rightBorder,
		topBlade: topBorder,
		bottomBlade: bottomBorder,
		effectiveHorizontalOffset,
		effectiveVerticalOffset,
	};
}
