export function displayResult(results) {
	const {
		imageWidth,
		imageHeight,
		borderWidth,
		borderHeight,
		leftBlade,
		rightBlade,
		topBlade,
		bottomBlade,
	} = results;

	document.getElementById("result").innerText =
		`image dimensions: ${imageHeight.toFixed(2)} x ${imageWidth.toFixed(
			2,
		)} inches\n` +
		`left blade: ${leftBlade.toFixed(2)} inches\n` +
		`right blade: ${rightBlade.toFixed(2)} inches\n` +
		`top blade: ${topBlade.toFixed(2)} inches\n` +
		`bottom blade: ${bottomBlade.toFixed(2)} inches`;

	document.getElementById("previewContainer").style.display = "block";
}

export function updatePreview(
	state,
	paperWidth = null,
	paperHeight = null,
	imageWidth = null,
	imageHeight = null,
) {
	const { previewOrientation, enableOffset, horizontalOffset, verticalOffset } =
		state;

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

		if (enableOffset) {
			const scaledHorizontalOffset = horizontalOffset * scale;
			const scaledVerticalOffset = verticalOffset * scale;
			printPreviewContainer.style.transform = `translate(${scaledHorizontalOffset}px, ${scaledVerticalOffset}px)`;
		} else {
			printPreviewContainer.style.transform = "translate(0, 0)";
		}
	} else {
		printPreviewContainer.style.width = "0";
		printPreviewContainer.style.height = "0";
		printPreview.style.width = "0";
		printPreview.style.height = "0";
	}

	return scale; // Return scale for blade positioning
}
