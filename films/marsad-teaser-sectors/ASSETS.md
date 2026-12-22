# The sectors teaser's four scenes

Generated on 22 December 2026 with Magnific (the client's account, free plan, `auto` mode at 1k, no credits spent),
then graded and scaled here with `tools/grade_scene.py`. They are generated pictures, not photographs of real places:
no real landmark is named in a prompt, and every kept image was checked at full size for lettering, melted or doubled
structures and a cartoon look (none found).

## Prompts

The 16:9 scenes, two variants each; the better one kept:

| Scene | Prompt | Kept |
|---|---|---|
| farms | A realistic wide night photograph of centre-pivot irrigation farms in the Saudi Arabian desert: large round green crop circles under moonlight, a few farm lights and a lit road, sand dunes far away. The horizon runs across the middle of the frame; the upper half is a large, dark, clear night sky with faint stars. No text. | the one with the pivot's boom across the near field (the other had a lit building inside rings, less real) |
| factories | A realistic wide night photograph of a petrochemical industrial city in the flat Saudi Arabian desert: refinery towers, pipes and tanks lit by thousands of warm lights, a little steam rising. (horizon and sky as above) | the near refinery (the other was small and far) |
| city | A realistic wide night photograph of Riyadh, Saudi Arabia, seen from a high vantage point: wide streets lit warm orange, low buildings, a few towers in the distance. (horizon and sky as above) | the long avenue running to the horizon |
| towers | A realistic wide night photograph of a cluster of modern glass skyscrapers of a financial district in Riyadh, lit from within, seen from a distance across the city. The towers rise into a large, dark, clear night sky with faint stars that fills the upper half of the frame. No text. | the cluster with the spire, palms in front |

The 9:16 scenes: the kept 16:9 image as an image reference, two variants each, the prompt "The same night photograph
as the reference, recomposed as a tall vertical frame: the same <scene>, the same light, colours and realism. The
<scene> fills the lower 40% of the frame; a large, dark, clear night sky with faint stars fills the upper 60%. No
text." Kept: the darker farm, the taller refinery, the straight avenue, the towers nearer the middle.

16 of the free plan's 20 daily images were used.

## The grade (`tools/grade_scene.py`)

Cropped to the format, scaled with Lanczos to 8 % over the frame (2074 x 1166, 1166 x 2074), the darks taken down
and a little violet, the sky graduated further down towards the space shot's near-black sky, a light unsharp mask.

| File | --sky-end | Sky median luma | Frame median |
|---|---|---|---|
| farms-16x9.jpg | 0.48 | 7 | 15 |
| factories-16x9.jpg | 0.60 | 12 | 18 |
| city-16x9.jpg | 0.72 | 5 | 11 |
| towers-16x9.jpg | 0.85 | 7 | 10 |
| farms-9x16.jpg | 0.64 | 7 | 23 |
| factories-9x16.jpg | 0.80 | 11 | 23 |
| city-9x16.jpg | 0.64 | 6 | 16 |
| towers-9x16.jpg | 0.85 | 10 | 19 |

A faint pattern sits in the sky of every generated image (a mark of the generator, the same shape in each): about
±2 luma levels before the grade, about ±1 after it, under the grain. Invisible at any normal setting; it shows only
when the contrast is stretched many times over.

## Where the shooting star flies

At rest the asset is centred on the frame at 1:1 (the frame shows it from x 77, y 43 in 16:9; x 43, y 77 in 9:16).
In each scene the star flies one straight line at one speed, from just beyond the left edge on the scene's cut to
just beyond the right edge on the next cut: 10 degrees below the horizontal in 16:9, 25 in 9:16, the same in every
scene so it reads as one star travelling. Each line, by a frame point it passes through, with its height at the two
edges and the skyline it clears (checked on the graded images, the lines drawn over them):

| Scene | 16:9 through | at the edges | 9:16 through | at the edges | Clears |
|---|---|---|---|---|---|
| farms | (1460, 370) | 113 → 451 | (1029, 788) | 308 → 812 | the dunes (16:9 ~540, 9:16 ~1280) and the moon (16:9 at (1440, 216), 9:16 at (1029, 946)) by 100 px or more |
| factories | (448, 300) | 221 → 560 | (540, 620) | 368 → 872 | the stacks' tops (16:9 from ~450, 9:16 ~1240) |
| city | (960, 400) | 231 → 569 | (540, 640) | 388 → 892 | the horizon (16:9 ~550-830, 9:16 ~1290) |
| towers | (1100, 400) | 206 → 545 | (540, 660) | 408 → 912 | the spire's tip (16:9 ~550 at x 1100, 9:16 ~1270 at x 615) |
