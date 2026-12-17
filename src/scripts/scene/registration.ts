// One third of Wilfredor's 3840 × 2677 scan. The crop centers on the space
// between Socrates' face and the hand counting off his arguments.
export const raphael = { width: 1280, height: 2677 / 3, cx: 674, cy: 546 };
export const socrates = { x: 465, y: 540 };

export function detailHeight(aspect: number) {
  // Preserve the hand in landscape and the listener in portrait.
  return Math.max(182 / aspect, Math.min(213, 354 / aspect));
}

export const poses = {
  detail: .155, retreat: .225, room: .413, advance: .485, pair: .68,
  release: .72, trace: .864, closed: .994,
};

// The central pair remains on the flat part of the mesh. The pen strokes
// use this exact projection when they leave the two hands.
export const gesture = { x: 665, y: 541 };
export const gestureHeight = (aspect:number) => Math.max(151/aspect,Math.min(169,297/aspect));
export interface PrintView {
  x:number;
  y:number;
  height:number;
  ink:number;
}
