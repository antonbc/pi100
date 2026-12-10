# Model sources

## rizal-portrait.jpg

The hangman head is textured with this photograph. It is not a downloaded game mesh.

- Original file in this repo: `public/models/rizal-portrait.jpg`
- Head texture: `public/models/rizal-head.png`, a crop of that photograph with the plain studio background removed. The face, hair, mustache, and ear are the photograph itself.
- Page: https://commons.wikimedia.org/wiki/File:Jose_Rizal_full.jpg
- Original file: https://upload.wikimedia.org/wikipedia/commons/c/c9/Jose_Rizal_full.jpg
- Wikimedia license: Public domain (`pd`). The file metadata says Copyrighted: False, artist unknown.
- What it is: a studio photograph of José Rizal, circa the 1890s. The Commons filename says "full"; the picture is a head-and-shoulders portrait.
- Why it can ship in this project: it was published in the 1890s, before 1930, so it is in the public domain in the United States. Wikimedia Commons distributes it as public domain. The colorized portrait supplied in chat was not copied into the repo.

The coat, arms, trousers, shoes, gallows, and the extra hair volume are original geometry in `src/components/scene/RizalFigure.tsx`.
