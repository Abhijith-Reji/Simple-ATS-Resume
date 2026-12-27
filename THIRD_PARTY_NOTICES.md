# Third-Party Notices

**Simple ATS Resume** includes or depends on the third-party software, templates, fonts, and compiled binaries listed below. Each component remains governed by its respective license.

This notice is also deployed alongside the compiled static assets at `THIRD_PARTY_NOTICES.txt`.

---

## 1. Default Resume Template

File: `src/app/core/constants/default-resume.ts`

The default anonymized LaTeX resume layout is derived from **jakegut/resume** by Jake Gutierrez, which is in turn based on **sb2nov/resume** by Sourabh Bajaj.

### jakegut/resume (MIT License)

- Upstream: https://github.com/jakegut/resume
- License: MIT

```text
MIT License

Copyright (c) 2020 Jake Gutierrez

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### sb2nov/resume (MIT License)

- Upstream: https://github.com/sb2nov/resume
- License: MIT

```text
The MIT License (MIT)

Copyright (c) 2026 Sourabh Bajaj

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 2. Frontend Libraries (`package.json`)

Installed versions inspected from `node_modules/`:

| Package(s) | Installed Version | License | Copyright Notice |
| --- | --- | --- | --- |
| `@angular/common`, `@angular/compiler`, `@angular/core`, `@angular/forms`, `@angular/platform-browser`, `@angular/router` | `22.3.4` | MIT | `Copyright (c) 2010-2026 Google LLC. https://angular.dev/license` |
| `@codemirror/autocomplete`, `@codemirror/view`, `@codemirror/state`, `@codemirror/commands`, `@codemirror/language`, `@codemirror/legacy-modes`, `@codemirror/search` | `6.20.4`, `6.44.4`, `6.7.6`, `6.11.2`, `6.13.1`, `6.5.5`, `6.7.3` | MIT | `Copyright (C) 2018-2021 by Marijn Haverbeke <marijn@haverbeke.berlin> and others` |
| `@lezer/highlight` | `1.2.5` | MIT | `Copyright (C) 2018 by Marijn Haverbeke <marijn@haverbeke.berlin> and others` |
| `tailwindcss` (build-time CSS framework) | `4.3.5` | MIT | `Copyright (c) Tailwind Labs, Inc.` |
| `rxjs` | `7.8.2` | Apache-2.0 | See Apache-2.0 notice below |
| `tslib` | `2.9.1` | 0BSD | `Copyright (c) Microsoft Corporation.` |
| `pdfjs-dist` | `6.5.438` | Apache-2.0 | See Section 3 below |

### MIT License (applies to Angular, CodeMirror 6, `@lezer/highlight`, and Tailwind CSS above)

```text
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### BSD Zero Clause License (`tslib` 2.9.1)

```text
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
```

### Apache License 2.0 (`rxjs` 7.8.2 & `pdfjs-dist` 6.5.438)

- Upstream (`rxjs`): https://github.com/ReactiveX/rxjs
- Full verbatim Apache License 2.0 text: [public/licenses/APACHE-2.0.txt](public/licenses/APACHE-2.0.txt) (deployed at `licenses/APACHE-2.0.txt`; official URL: https://www.apache.org/licenses/LICENSE-2.0).

---

## 3. PDF.js (`pdfjs-dist` and `public/pdfjs/pdf.worker.min.mjs`)

- Package: `pdfjs-dist` `6.5.438` (upstream: https://github.com/mozilla/pdf.js)
- Vendored worker: `public/pdfjs/pdf.worker.min.mjs` (`1,271,915` bytes)
  - SHA-256: `1e64c8240e54735ec5913b37acd5134747799cb8c6bb3777c70adbc01232d2aa`
- Separate `NOTICE` file: none present in `node_modules/pdfjs-dist/`.
- License: **Apache License, Version 2.0**

```text
Apache License
Version 2.0, January 2004
http://www.apache.org/licenses/

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

Full verbatim text included at [public/licenses/APACHE-2.0.txt](public/licenses/APACHE-2.0.txt) (deployed at `licenses/APACHE-2.0.txt`).

---

## 4. BusyTeX & pdfTeX (`public/wasm/busytex.wasm` and `public/wasm/busytex.js`)

The client-side WebAssembly `pdflatex` engine is vendored **unmodified** from the pinned BusyTeX release below:

- Upstream repository: https://github.com/busytex/busytex
- Pinned release tag: `build_wasm_4499aa69fd3cf77ad86a47287d9a5193cf5ad993_7936974349_1`
- Pinned commit: `4499aa69fd3cf77ad86a47287d9a5193cf5ad993`
- Pinned source tree: https://github.com/busytex/busytex/tree/4499aa69fd3cf77ad86a47287d9a5193cf5ad993
- Pinned release page: https://github.com/busytex/busytex/releases/tag/build_wasm_4499aa69fd3cf77ad86a47287d9a5193cf5ad993_7936974349_1
- Vendored artifacts (unmodified):
  - `public/wasm/busytex.wasm` (`30,363,063` bytes, SHA-256: `a7785b59bfddb8667e7738443f111430e3ee2bd3ec0c1c26629267849e091415`)
  - `public/wasm/busytex.js` (`295,606` bytes, SHA-256: `f381d9ba816d9a4389d429f54fe85f13396aa2f822973d9b66e1f527ced3434b`)

### Build Script & Loader License (BusyTeX repository)

```text
MIT License

Copyright (c) 2023 Vadim Kantorov

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Compiled Binary License & GPLv2+ Source Availability (`pdfTeX` / TeX Live 2023)

BusyTeX's published WebAssembly binaries are **not** covered by BusyTeX's MIT license; they statically link TeX Live components including **`pdfTeX`** (**GNU General Public License, version 2 or later — GPLv2+**) and supporting libraries (`kpathsea`, `expat`, `fontconfig`, etc.).

- **Exact upstream dependencies recorded in BusyTeX `versions.txt` for this pinned release:**
  - TeX Live 2023 source: https://github.com/TeX-Live/texlive-source/archive/refs/heads/tags/texlive-2023.0.tar.gz
  - TeX Live 2023 ISO: https://tug.ctan.org/systems/texlive/Images/texlive2023-20230313.iso
  - Ubuntu packages base: https://packages.ubuntu.com/lunar/
  - expat 2.5.0: https://github.com/libexpat/libexpat/releases/download/R_2_5_0/expat-2.5.0.tar.gz
  - fontconfig 2.13.96: https://www.freedesktop.org/software/fontconfig/release/fontconfig-2.13.96.tar.gz
  - Emscripten toolchain: `3.1.43`
- **GNU GPLv2+ Notice:**

  ```text
  pdfTeX and other GNU GPL-licensed TeX Live components compiled inside
  busytex.wasm are free software: you can redistribute them and/or modify them
  under the terms of the GNU General Public License as published by the Free
  Software Foundation, either version 2 of the License, or (at your option) any
  later version.

  These programs are distributed in the hope that it will be useful, but WITHOUT
  ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS
  FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details:
  https://www.gnu.org/licenses/old-licenses/gpl-2.0.html
  ```

  Full verbatim GNU GPLv2 text included at [public/licenses/GPL-2.0.txt](public/licenses/GPL-2.0.txt) (deployed at `licenses/GPL-2.0.txt`).

- **GPLv2 Section 3 Source Availability & Written Offer:**
  The unmodified `busytex.wasm` and `busytex.js` binaries are built directly from the pinned BusyTeX commit (`4499aa69fd3cf77ad86a47287d9a5193cf5ad993`) and upstream source archives listed above. To satisfy GPLv2 Section 3, you may obtain the complete corresponding source code from those pinned links or by contacting the maintainer via the repository issue tracker within three (3) years of distribution for the corresponding source code used to produce the distributed WebAssembly binary.

---

## 5. Bundled TeX Packages & Fonts (`public/wasm/resume-texmf.bin` & `resume-texmf.json`)

- `public/wasm/resume-texmf.bin` (`12,376,918` bytes, 502 files)
  - SHA-256: `1334cb73756d95b445a56f0e867ec155e52b3c16249f01247bdd46840601e5c7`
- `public/wasm/resume-texmf.json` (`41,281` bytes)
  - SHA-256: `8b9c524ed59d8a8117d554b5ddf7db7a0ba0e1b0fc8e6120659db5e10c2f07cd`

The bundle contains a minimal subset of TeX Live 2023 (`pdflatex.fmt`, `pdftex.map` with `fontawesome5.map` appended, kpathsea `ls-R` databases, core LaTeX base/graphics/url/tools/l3kernel/babel-english support files, and standard Computer Modern fonts) plus the packages below.

| Package / Asset | Version / Origin | Copyright Notice | License |
| --- | --- | --- | --- |
| `article.cls` (LaTeX base) | `2022/07/02 v1.4n` (TeX Live 2023) | `Copyright (C) 1993-2022 The LaTeX Project and any individual authors listed elsewhere` | LPPL 1.3c or later |
| `color.sty` (LaTeX graphics) | TeX Live 2023 | `Copyright (C) 1994--1999 David Carlisle; Copyright (C) 2005-2022 LaTeX Project` | LPPL 1.3c or later |
| `multicol.sty` (LaTeX tools) | TeX Live 2023 | `Copyright (C) 1993-2022 The LaTeX Project and any individual authors listed elsewhere` | LPPL 1.3c or later |
| `hyperref.sty` (`Hyperref Bundle`) | `2023-02-07 v7.00v` (TeX Live 2023) | `1995-2001 Sebastian Rahtz, with portions written by David Carlisle and Heiko Oberdiek; 2001-2015 Heiko Oberdiek; 2016-2019 Oberdiek Package Support Group; 2019-2022 LaTeX Project` | LPPL 1.3 or later |
| `fancyhdr.sty` | TeX Live 2023 | `Copyright (C) 1994-2022 by Pieter van Oostrum <pieter@vanoostrum.org>` | LPPL 1.3 or later |
| `babel.sty` (with English locale) | `2023/02/13 3.86` (TeX Live 2023) | `Copyright (C) 2012-2023 Javier Bezos and Johannes L. Braams; Copyright (C) 1989-2012 Johannes L. Braams and any individual authors listed elsewhere` | LPPL 1.3 or later |
| `fullpage.sty` (from `preprint` / `fullpage.dtx`) | CTAN `preprint` | `Copyright 1994-1999 Patrick W Daly` (Max-Planck-Institut für Aeronomie) | LPPL (any version) |
| `titlesec.sty` | CTAN `titlesec` | `Copyright (C) 1998-2025 Javier Bezos http://www.texnia.com` | **MIT License** |
| `enumitem.sty` | `2025/02/06 v3.11` (CTAN `enumitem`) | `Copyright (C) 2003-2025 Javier Bezos http://www.texnia.com` | **MIT License** |
| `glyphtounicode.tex` | `lcdf-typetools` v2.95 (TeX Live 2023) | Derived from Adobe Glyph List (`glyphlist.txt` v2.0) and `texglyphlist.txt` / `texglyphlist-g2u.txt` v2.95 | TeX Live / respective upstream terms |
| `fontawesome5` (TeX support files: `.sty`, `.def`, `.fd`, `.enc`, `.map`, `.tfm`) | `2022/05/02 v5.15.4` (CTAN `fontawesome5`) | `Copyright 2018--2022 Marcel Krueger` | LPPL 1.3c or later |
| `FontAwesome5Free-Solid.pfb`, `FontAwesome5Free-Regular.pfb`, `FontAwesome5Brands-Regular.pfb` | Font Awesome 5 Free `5.15.4` (`@fontawesome` / Fort Awesome) | Icons and fonts by Fort Awesome (https://fontawesome.com) | **SIL OFL 1.1** (fonts) / **CC BY 4.0** (upstream Font Awesome Free icon set) |
| Computer Modern fonts (`cm*.tfm` and AMS Type1 `cm*.pfb`) | TeX Live 2023 / AMS Fonts | Original Computer Modern design by Donald E. Knuth; Type1 outlines: `Copyright (c) 1997, 2009 American Mathematical Society (<http://www.ams.org>)` (with Reserved Font Names) | Knuth / Public Domain (design & metrics) and **SIL OFL 1.1** (AMS Type1 outlines) |

### Traceability Notes for LPPL, Generated Files, and Fonts

- **LaTeX Project Public License (LPPL):** Full text of LPPL 1.3c is available at https://www.latex-project.org/lppl/lppl-1-3c.txt (latest: https://www.latex-project.org/lppl.txt).
- **Generated `fullpage.sty` (`preprint`):** The `fullpage.sty` file included in `resume-texmf.bin` was extracted from the `package` guard of `fullpage.dtx` (`Copyright 1994-1999 Patrick W Daly`, LPPL). The unmodified upstream source archive (`preprint.zip` containing `fullpage.dtx` and `fullpage.ins`) is available from CTAN at https://ctan.org/pkg/preprint and https://mirrors.ctan.org/macros/latex/contrib/preprint.zip.
- **Font Awesome 5 Free:** The `fontawesome5` LaTeX package is maintained by Marcel Krüger under LPPL 1.3c (https://ctan.org/pkg/fontawesome5). Per its `README.md`, the included Type1 icon fonts (`FontAwesome5Free-Solid`, `FontAwesome5Free-Regular`, `FontAwesome5Brands-Regular` v5.15.4) are provided by Fort Awesome (https://fontawesome.com) under the **SIL Open Font License 1.1** (https://openfontlicense.org/open-font-license-official-text/), and the upstream Font Awesome Free icon set is distributed under **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/) for icons, **SIL OFL 1.1** for fonts, and MIT for code. This application is not an official Font Awesome project.
- **Computer Modern Type1 Fonts (AMS):** The bundled `cm*.pfb` outlines carry Reserved Font Names (for example, `CMR10`) and are licensed under the **SIL Open Font License 1.1** (https://scripts.sil.org/OFL), Copyright (c) 1997, 2009 American Mathematical Society (http://www.ams.org).
- **Remaining TeX Live 2023 support files:** All other bundled `.sty`, `.cls`, `.def`, `.cfg`, `.fd`, `.enc`, `.tex`, and `.cnf` files inside `resume-texmf.bin` come unmodified from TeX Live 2023 (`texlive2023-20230313`), except `pdftex.map` (which has `fontawesome5.map` appended) and generated kpathsea `ls-R` index files. Their individual copyright headers remain intact inside the files within `resume-texmf.bin`.
