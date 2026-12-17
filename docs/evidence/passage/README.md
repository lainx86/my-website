# 07.2 · The frozen hall

[Current wide framing at 1910 × 953](wide-hall.jpg) shows the hold at 44%. The still sheets below predate the full-width crop and the additional depth in the crowd.

[Watch the camera pass](hall.mp4) from Socrates to the gathering, then to the two philosophers and back. Watch the listeners cross the fluted columns on both sides. The recording samples 180 browser frames at 24 fps. Scroll position controls the live scene. The site loads no movie.

All 90 forward JPEGs from the 1440 × 900 WebGL 2 capture matched their reverse counterparts byte for byte. In separate captures at 44% and 58%, aligning features on the central speakers left a median horizontal shift of about 14 pixels in the left crowd and 6–8 pixels in the right crowd.

## Earlier checks

Read each sheet from left to right, top to bottom. At 53%, 58%, 62% and 69% of Interlude, the camera passes the writer, looks across Diogenes, rises and settles on Plato and Aristotle.

- [Desktop, 1440 × 900](1440.jpg)
- [Portrait, 390 × 844](390.jpg)
- [Landscape, 844 × 390](844.jpg)

Chromium rendered these captures in WebGL 2 via SwiftShader. The forward and return JPEGs at the 58% stop matched byte for byte in each viewport. The shallow relief preserves the original viewpoint within a limited range. Small areas of reconstructed stone can look soft near the foreground silhouettes.

The production build passed 14 Chromium and two Firefox checks. Chromium exercised WebGPU and WebGL 2 in software, reverse scroll, direct Contact links, resize, simulated touch, reduced motion and missing assets. Both browsers covered keyboard navigation and access without JavaScript. Two WebKit checks could not launch on this host due to missing ICU 74 and libxml2 dependencies. Physical phone and hardware GPU checks remain open.
