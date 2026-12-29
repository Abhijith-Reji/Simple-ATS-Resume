/**
 * Pre-loaded, anonymized ATS-friendly LaTeX resume template.
 *
 * Package optimization notes:
 * - Kept & bundled: article (letterpaper, 11pt), fullpage, titlesec, color,
 *   enumitem, hyperref, fancyhdr, babel (english), multicol, glyphtounicode,
 *   and fontawesome5 (Type1 runtime subset for the 4 header icons).
 * - Stripped unused packages: latexsym, marvosym, verbatim, tabularx
 *   (the layout uses standard tabular* environments).
 * - Preserves \input{glyphtounicode} and \pdfgentounicode=1 for machine-readable
 *   ATS text extraction.
 */
export const DEFAULT_RESUME_TEX = `%-------------------------
% Simple ATS Resume
%------------------------

\\documentclass[letterpaper,11pt]{article}

\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage[usenames,dvipsnames]{color}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{fancyhdr}
\\usepackage[english]{babel}
\\usepackage{fontawesome5}
\\usepackage{multicol}
\\setlength{\\multicolsep}{-3.0pt}
\\setlength{\\columnsep}{-1pt}
\\input{glyphtounicode}

\\pagestyle{fancy}
\\fancyhf{} % clear all header and footer fields
\\fancyfoot{}
\\renewcommand{\\headrulewidth}{0pt}
\\renewcommand{\\footrulewidth}{0pt}
\\setlength{\\footskip}{5pt}

% Adjust margins
\\addtolength{\\oddsidemargin}{-0.6in}
\\addtolength{\\evensidemargin}{-0.5in}
\\addtolength{\\textwidth}{1.19in}
\\addtolength{\\topmargin}{-.7in}
\\addtolength{\\textheight}{1.4in}

\\urlstyle{same}

\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

% Sections formatting
\\titleformat{\\section}{
  \\vspace{-4pt}\\scshape\\raggedright\\large\\bfseries
}{}{0em}{}[\\color{black}\\titlerule \\vspace{-5pt}]

% Ensure that generated PDF is machine readable / ATS parsable
\\pdfgentounicode=1

%-------------------------
% Custom commands
\\newcommand{\\resumeItem}[1]{
  \\item\\small{
    {#1 \\vspace{-2pt}}
  }
}

\\newcommand{\\classesList}[4]{
  \\item\\small{
    {#1 #2 #3 #4 \\vspace{-2pt}}
  }
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
    \\begin{tabular*}{1.0\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
      \\textbf{#1} & \\textbf{\\small #2} \\\\
      \\textit{\\small#3} & \\textit{\\small #4} \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeSubSubheading}[2]{
    \\item
    \\begin{tabular*}{1.0\\textwidth}{l@{\\extracolsep{\\fill}}r}
      \\textit{\\small#1} & \\textit{\\small #2} \\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
    \\item
    \\begin{tabular*}{1.0\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
      \\small#1 & \\textbf{\\small #2}\\\\
    \\end{tabular*}\\vspace{-7pt}
}

\\newcommand{\\resumeSubItem}[1]{\\resumeItem{#1}\\vspace{-4pt}}

\\renewcommand\\labelitemi{$\\vcenter{\\hbox{\\tiny$\\bullet$}}$}
\\renewcommand\\labelitemii{$\\vcenter{\\hbox{\\tiny$\\bullet$}}$}

\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.0in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-5pt}}

%-------------------------------------------
%%%%%%  RESUME STARTS HERE  %%%%%%%%%%%%%%%%%%%%%%%%%%%%

\\begin{document}

%----------HEADING----------
\\begin{center}
    {\\Huge \\scshape John Doe} \\\\ \\vspace{1pt}
    \\small \\raisebox{-0.1\\height}\\faPhone\\ 555-123-4567 ~
    \\href{mailto:johndoe@example.com}{\\raisebox{-0.2\\height}\\faEnvelope\\ \\underline{johndoe@example.com}} ~
    \\href{https://linkedin.com/in/johndoe}{\\raisebox{-0.2\\height}\\faLinkedin\\ \\underline{linkedin.com/in/johndoe}} ~
    \\href{https://github.com/johndoe}{\\raisebox{-0.2\\height}\\faGithub\\ \\underline{github.com/johndoe}}
    \\vspace{-8pt}
\\end{center}

%-----------EDUCATION-----------
\\section{Education}
  \\resumeSubHeadingListStart
    \\resumeSubheading
      {State University}{Aug. 2019 -- May 2023}
      {Bachelor of Science in Computer Science, GPA: 3.8/4.0}{City, State}
  \\resumeSubHeadingListEnd

%------RELEVANT COURSEWORK-------
\\section{Relevant Coursework}
    \\begin{multicols}{4}
        \\begin{itemize}[itemsep=-5pt, parsep=3pt]
            \\item\\small Data Structures
            \\item Software Methodology
            \\item Algorithms Analysis
            \\item Database Management
            \\item Artificial Intelligence
            \\item Operating Systems
            \\item Computer Architecture
            \\item Distributed Systems
        \\end{itemize}
    \\end{multicols}
    \\vspace*{2.0\\multicolsep}

%-----------EXPERIENCE-----------
\\section{Experience}
  \\resumeSubHeadingListStart

    \\resumeSubheading
      {Software Engineer}{June 2023 -- Present}
      {Example Systems Inc.}{San Francisco, CA}
      \\resumeItemListStart
        \\resumeItem{Designed and shipped event-driven backend microservices in TypeScript, Node.js, and PostgreSQL handling 12M+ daily API requests.}
        \\resumeItem{Reduced p95 API latency by 38\\% through Redis read-through caching, query indexing, and connection pool tuning.}
        \\resumeItem{Built automated CI pipelines and containerized deployments with Docker and Kubernetes, cutting release cycles from days to under 15 minutes.}
        \\resumeItem{Partnered with product and frontend engineers to deliver real-time analytics dashboards using Angular and WebSockets.}
      \\resumeItemListEnd

    \\resumeSubheading
      {Software Engineering Intern}{May 2022 -- Aug. 2022}
      {Sample Technologies}{Seattle, WA}
      \\resumeItemListStart
        \\resumeItem{Implemented automated integration and unit test suites, increasing service test coverage from 61\\% to 89\\%.}
        \\resumeItem{Refactored legacy REST endpoints into modular OpenAPI-documented handlers, eliminating 40\\% of duplicate validation code.}
        \\resumeItem{Created internal CLI tooling in Python that saved engineers approximately 6 hours per week during staging environment setup.}
      \\resumeItemListEnd

  \\resumeSubHeadingListEnd
\\vspace{-16pt}

%-----------PROJECTS-----------
\\section{Projects}
    \\vspace{-2pt}
    \\resumeSubHeadingListStart
      \\resumeProjectHeading
          {\\textbf{Simple ATS Resume} $|$ \\emph{Angular, TypeScript, WebAssembly, LaTeX}}{Jan. 2025 -- Present}
          \\resumeItemListStart
            \\resumeItem{Built a zero-backend, browser-based LaTeX resume editor compiling ATS-readable PDFs via WebAssembly inside a Web Worker.}
            \\resumeItem{Implemented CodeMirror 6 editing, structured TeX log diagnostics with click-to-jump errors, and debounced local persistence.}
            \\resumeItem{Trimmed the bundled TeX distribution to minimal required packages to enable fast cold starts on static hosting.}
          \\resumeItemListEnd
      \\resumeProjectHeading
          {\\textbf{Log Viewer CLI} $|$ \\emph{Go, SQLite, Docker}}{Sept. 2023 -- Dec. 2023}
          \\resumeItemListStart
            \\resumeItem{Engineered a streaming log analyzer indexing structured JSON logs locally at over 250k lines per second.}
            \\resumeItem{Added regex filtering, latency percentile summaries, and exportable incident timelines for rapid debugging.}
          \\resumeItemListEnd
    \\resumeSubHeadingListEnd
\\vspace{-15pt}

%-----------TECHNICAL SKILLS-----------
\\section{Technical Skills}
 \\begin{itemize}[leftmargin=0.15in, label={}]
    \\small{\\item{
     \\textbf{Languages}{: TypeScript, JavaScript, Python, Java, C++, Go, SQL, HTML/CSS} \\\\
     \\textbf{Frameworks \\& Libraries}{: Angular, React, Node.js, Express, Spring Boot, Flask, Tailwind CSS} \\\\
     \\textbf{Developer Tools}{: Git, Docker, Kubernetes, Linux, PostgreSQL, Redis, AWS, VS Code}
    }}
 \\end{itemize}
 \\vspace{-16pt}

%-----------CERTIFICATIONS & ACTIVITIES-----------
\\section{Leadership \\& Activities}
  \\resumeSubHeadingListStart
    \\resumeSubheading
      {Open Source Study Group}{Sept. 2021 -- May 2023}
      {Technical Lead}{State University}
      \\resumeItemListStart
        \\resumeItem{Led weekly workshops on algorithms, system design, and collaborative debugging for 45+ undergraduate students.}
        \\resumeItem{Organized two campus hackathons featuring 120 participants and coordinated technical mentorship with industry alumni.}
      \\resumeItemListEnd
  \\resumeSubHeadingListEnd

%-------------------------------------------
\\end{document}
`;
