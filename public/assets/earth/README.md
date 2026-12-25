# Earth surface

By default the globe paints its surface from real country geometry (Natural Earth, via the `world-atlas` npm package,
public domain), tinted by latitude, with a coastal glow, a graticule and borders. Nothing in this folder is required.

## Using a photographic texture (optional)
Place an equirectangular (2:1, longitude -180 to 180 left to right) image here named exactly:

    earth-blue-marble.jpg

or run `npm run fetch:earth` to download NASA's Blue Marble (public domain; credit NASA Earth Observatory).
When the file exists the globe uses it automatically; markers and lineage still use the true coordinates because both
surfaces share the same longitude/latitude mapping. A 2048x1024 image is plenty; larger files cost load time and GPU memory.

Whatever image you use, check its licence before redistributing the project.
