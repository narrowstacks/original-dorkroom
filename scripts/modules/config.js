// Configuration constants
export const BLADE_THICKNESS = 50; // In pixels
export const LEFT_BLADE_ADJUSTMENT = 2; // Extra pixels to move left blade out
export const RIGHT_BLADE_ADJUSTMENT = 2; // Pixels to move right blade in
export const TOP_BLADE_ADJUSTMENT = 2; // Extra pixels to move top blade out
export const BOTTOM_BLADE_ADJUSTMENT = 2; // Pixels to move bottom blade in

export const aspectRatios = {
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

export const paperSizes = {
	"4x5": "4x5",
	"4x6": "4x6 (postcard)",
	"5x7": "5x7",
	"8x10": "8x10",
	"11x14": "11x14",
	"16x20": "16x20",
	"20x24": "20x24",
	Custom: "Custom",
};

export const paperDimensions = {
	"4x5": [5, 4],
	"4x6": [6, 5],
	"5x7": [7, 5],
	"8x10": [10, 8],
	"11x14": [14, 11],
	"16x20": [20, 16],
	"20x24": [24, 20],
	Custom: [null, null],
};
