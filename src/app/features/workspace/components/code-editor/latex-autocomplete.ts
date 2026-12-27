import { Completion, CompletionContext, CompletionResult, snippetCompletion } from '@codemirror/autocomplete';

/**
 * Packages verified present and compilable in public/wasm/resume-texmf.bin (resume-texmf.json).
 * Restricting \usepackage{...} completions to this list avoids missing-package/font errors.
 * Note: fontenc (needs ecrm*.tfm for [T1]) and latexsym (needs lasy*.tfm) are intentionally excluded.
 */
export const BUNDLED_PACKAGES: readonly { name: string; detail: string }[] = [
  { name: 'fullpage', detail: 'Tighter page margins' },
  { name: 'titlesec', detail: 'Custom section heading formatting' },
  { name: 'color', detail: 'Text and rule colors' },
  { name: 'enumitem', detail: 'Custom list spacing and labels' },
  { name: 'hyperref', detail: 'Clickable PDF links and outlines' },
  { name: 'fancyhdr', detail: 'Headers and footers' },
  { name: 'babel', detail: 'Language hyphenation and localization' },
  { name: 'fontawesome5', detail: 'Header icon glyphs (Type1 subset)' },
  { name: 'multicol', detail: 'Multi-column lists and coursework' },
  { name: 'graphicx', detail: 'Graphics and scaling helpers' },
  { name: 'url', detail: 'Formatted URLs' },
  { name: 'array', detail: 'Extended tabular column specs' },
  { name: 'calc', detail: 'Arithmetic in lengths' },
  { name: 'enumerate', detail: 'Custom numbered lists' },
  { name: 'ifthen', detail: 'Conditional macros' },
  { name: 'inputenc', detail: 'Input character encoding' },
  { name: 'rotating', detail: 'Rotated boxes and floats' },
  { name: 'lscape', detail: 'Landscape sections' },
  { name: 'alltt', detail: 'Verbatim-like text with macros' },
  { name: 'xspace', detail: 'Smart spacing after macros' },
  { name: 'fix-cm', detail: 'Arbitrary Computer Modern font sizes' },
];

const ENVIRONMENTS: readonly { name: string; body: string; detail: string }[] = [
  { name: 'itemize', body: '  \\item ${1:Item text}', detail: 'Bullet list' },
  { name: 'enumerate', body: '  \\item ${1:Item text}', detail: 'Numbered list' },
  { name: 'center', body: '  ${1}', detail: 'Centered block' },
  { name: 'multicols', body: '  ${1}', detail: 'Multi-column block (pass column count)' },
  { name: 'tabular*', body: '  ${1}', detail: 'Full-width table' },
  { name: 'tabular', body: '  ${1}', detail: 'Table' },
  { name: 'document', body: '${1}', detail: 'Main document body' },
  { name: 'flushleft', body: '  ${1}', detail: 'Left-aligned block' },
  { name: 'flushright', body: '  ${1}', detail: 'Right-aligned block' },
  { name: 'quote', body: '  ${1}', detail: 'Indented quote' },
  { name: 'alltt', body: '  ${1}', detail: 'Monospace block allowing commands' },
];

// Icons verified present in fontawesome5-mapping.def inside public/wasm/resume-texmf.bin
const FONTAWESOME_ICONS: readonly { cmd: string; detail: string }[] = [
  { cmd: '\\faPhone', detail: 'Phone icon' },
  { cmd: '\\faEnvelope', detail: 'Email icon' },
  { cmd: '\\faLinkedin', detail: 'LinkedIn icon' },
  { cmd: '\\faLinkedinIn', detail: 'LinkedIn (in) icon' },
  { cmd: '\\faGithub', detail: 'GitHub icon' },
  { cmd: '\\faGitlab', detail: 'GitLab icon' },
  { cmd: '\\faTwitter', detail: 'Twitter icon' },
  { cmd: '\\faStackOverflow', detail: 'Stack Overflow icon' },
  { cmd: '\\faGlobe', detail: 'Website / globe icon' },
  { cmd: '\\faLink', detail: 'Link icon' },
  { cmd: '\\faMapMarker', detail: 'Location pin icon' },
  { cmd: '\\faHome', detail: 'Home icon' },
  { cmd: '\\faAt', detail: '@ symbol icon' },
  { cmd: '\\faCalendar', detail: 'Calendar icon' },
  { cmd: '\\faCalendarCheck', detail: 'Calendar check icon' },
  { cmd: '\\faBriefcase', detail: 'Work / briefcase icon' },
  { cmd: '\\faGraduationCap', detail: 'Education / graduation cap icon' },
  { cmd: '\\faCode', detail: 'Code icon' },
  { cmd: '\\faCodeBranch', detail: 'Git branch icon' },
  { cmd: '\\faFilePdf', detail: 'PDF document icon' },
  { cmd: '\\faUser', detail: 'User / profile icon' },
  { cmd: '\\faCertificate', detail: 'Certificate icon' },
  { cmd: '\\faTrophy', detail: 'Trophy icon' },
  { cmd: '\\faAward', detail: 'Award icon' },
];

const COMMAND_COMPLETIONS: readonly Completion[] = [
  // Resume template custom macros (prioritized at top)
  snippetCompletion('\\resumeSubheading\n  {${1:Role}}{${2:Dates}}\n  {${3:Company}}{${4:Location}}', {
    label: '\\resumeSubheading',
    type: 'function',
    detail: 'Role, dates, company, location',
    boost: 20,
  }),
  snippetCompletion('\\resumeProjectHeading\n  {\\textbf{${1:Project Name}} $|$ \\emph{${2:Tech Stack}}}{${3:Dates}}', {
    label: '\\resumeProjectHeading',
    type: 'function',
    detail: 'Project heading with tech stack & dates',
    boost: 19,
  }),
  snippetCompletion('\\resumeSubSubheading{${1:Subtitle}}{${2:Dates}}', {
    label: '\\resumeSubSubheading',
    type: 'function',
    detail: 'Secondary heading row',
    boost: 18,
  }),
  snippetCompletion('\\resumeItem{${1:Accomplishment with measurable impact.}}', {
    label: '\\resumeItem',
    type: 'function',
    detail: 'Single resume bullet',
    boost: 20,
  }),
  snippetCompletion('\\resumeSubItem{${1:Item text}}', {
    label: '\\resumeSubItem',
    type: 'function',
    detail: 'Compact sub-bullet',
    boost: 15,
  }),
  snippetCompletion('\\resumeSubHeadingListStart\n  ${1}\n\\resumeSubHeadingListEnd', {
    label: '\\resumeSubHeadingListStart',
    type: 'function',
    detail: 'Start + end section entries list',
    boost: 17,
  }),
  {
    label: '\\resumeSubHeadingListEnd',
    type: 'function',
    detail: 'Close section entries list',
    boost: 14,
  },
  snippetCompletion('\\resumeItemListStart\n  \\resumeItem{${1:Bullet point.}}\n\\resumeItemListEnd', {
    label: '\\resumeItemListStart',
    type: 'function',
    detail: 'Start + end bullet list',
    boost: 17,
  }),
  {
    label: '\\resumeItemListEnd',
    type: 'function',
    detail: 'Close bullet list',
    boost: 14,
  },
  snippetCompletion('\\classesList{${1:Course 1}}{${2:Course 2}}{${3:Course 3}}{${4:Course 4}}', {
    label: '\\classesList',
    type: 'function',
    detail: 'Four-item coursework line',
    boost: 12,
  }),

  // Core structure & environment snippets
  snippetCompletion('\\section{${1:Section Title}}', {
    label: '\\section',
    type: 'keyword',
    detail: 'Major resume section',
    boost: 16,
  }),
  snippetCompletion('\\subsection{${1:Title}}', {
    label: '\\subsection',
    type: 'keyword',
    detail: 'Subsection heading',
    boost: 8,
  }),
  snippetCompletion('\\begin{${1:itemize}}\n  ${2}\n\\end{${1:itemize}}', {
    label: '\\begin',
    type: 'keyword',
    detail: 'Begin environment with matching \\end',
    boost: 13,
  }),
  snippetCompletion('\\end{${1:itemize}}', {
    label: '\\end',
    type: 'keyword',
    detail: 'End environment',
    boost: 6,
  }),
  snippetCompletion('\\usepackage{${1:package}}', {
    label: '\\usepackage',
    type: 'keyword',
    detail: 'Load bundled LaTeX package',
    boost: 9,
  }),
  snippetCompletion('\\input{${1:glyphtounicode}}', {
    label: '\\input',
    type: 'keyword',
    detail: 'Include TeX file',
    boost: 5,
  }),

  // Links & formatting
  snippetCompletion('\\href{${1:https://example.com}}{\\underline{${2:link text}}}', {
    label: '\\href',
    type: 'keyword',
    detail: 'Hyperlink with visible label',
    boost: 15,
  }),
  snippetCompletion('\\url{${1:https://example.com}}', {
    label: '\\url',
    type: 'keyword',
    detail: 'Formatted URL link',
    boost: 7,
  }),
  snippetCompletion('\\textbf{${1:bold text}}', {
    label: '\\textbf',
    type: 'keyword',
    detail: 'Bold text',
    boost: 15,
  }),
  snippetCompletion('\\textit{${1:italic text}}', {
    label: '\\textit',
    type: 'keyword',
    detail: 'Italic text',
    boost: 14,
  }),
  snippetCompletion('\\emph{${1:emphasized text}}', {
    label: '\\emph',
    type: 'keyword',
    detail: 'Emphasized text',
    boost: 13,
  }),
  snippetCompletion('\\underline{${1:text}}', {
    label: '\\underline',
    type: 'keyword',
    detail: 'Underlined text',
    boost: 10,
  }),
  snippetCompletion('\\textsc{${1:small caps}}', {
    label: '\\textsc',
    type: 'keyword',
    detail: 'Small caps text',
    boost: 7,
  }),
  snippetCompletion('\\texttt{${1:monospace}}', {
    label: '\\texttt',
    type: 'keyword',
    detail: 'Monospace text',
    boost: 7,
  }),
  snippetCompletion('\\textsf{${1:sans-serif}}', {
    label: '\\textsf',
    type: 'keyword',
    detail: 'Sans-serif text',
    boost: 5,
  }),
  snippetCompletion('\\item ${1:Item text}', {
    label: '\\item',
    type: 'keyword',
    detail: 'List item',
    boost: 11,
  }),
  snippetCompletion('\\vspace{${1:-4pt}}', {
    label: '\\vspace',
    type: 'keyword',
    detail: 'Vertical spacing adjustment',
    boost: 11,
  }),
  snippetCompletion('\\hspace{${1:4pt}}', {
    label: '\\hspace',
    type: 'keyword',
    detail: 'Horizontal spacing adjustment',
    boost: 8,
  }),
  snippetCompletion('\\setlength{${1:\\cmd}}{${2:0pt}}', {
    label: '\\setlength',
    type: 'keyword',
    detail: 'Set LaTeX length',
    boost: 6,
  }),
  snippetCompletion('\\addtolength{${1:\\cmd}}{${2:0in}}', {
    label: '\\addtolength',
    type: 'keyword',
    detail: 'Adjust LaTeX length',
    boost: 6,
  }),
  snippetCompletion('\\raisebox{${1:-0.2\\height}}{${2:content}}', {
    label: '\\raisebox',
    type: 'keyword',
    detail: 'Shift box vertically',
    boost: 5,
  }),
  snippetCompletion('\\color{${1:black}}', {
    label: '\\color',
    type: 'keyword',
    detail: 'Switch text color',
    boost: 5,
  }),
  snippetCompletion('\\newcommand{\\${1:name}}[${2:1}]{${3:definition}}', {
    label: '\\newcommand',
    type: 'keyword',
    detail: 'Define custom macro',
    boost: 4,
  }),
  snippetCompletion('\\renewcommand{\\${1:name}}{${2:definition}}', {
    label: '\\renewcommand',
    type: 'keyword',
    detail: 'Redefine existing macro',
    boost: 4,
  }),

  // Size & alignment toggles
  { label: '\\tiny', type: 'keyword', detail: 'Tiny font size', boost: 3 },
  { label: '\\footnotesize', type: 'keyword', detail: 'Footnote font size', boost: 3 },
  { label: '\\small', type: 'keyword', detail: 'Small font size', boost: 6 },
  { label: '\\normalsize', type: 'keyword', detail: 'Normal font size', boost: 3 },
  { label: '\\large', type: 'keyword', detail: 'Large font size', boost: 4 },
  { label: '\\Large', type: 'keyword', detail: 'Larger font size', boost: 3 },
  { label: '\\huge', type: 'keyword', detail: 'Huge font size', boost: 3 },
  { label: '\\Huge', type: 'keyword', detail: 'Largest font size', boost: 3 },
  { label: '\\scshape', type: 'keyword', detail: 'Small caps shape', boost: 3 },
  { label: '\\bfseries', type: 'keyword', detail: 'Bold font weight', boost: 3 },
  { label: '\\raggedright', type: 'keyword', detail: 'Left-align text', boost: 3 },
  { label: '\\raggedbottom', type: 'keyword', detail: 'Prevent vertical stretching', boost: 2 },
  { label: '\\centering', type: 'keyword', detail: 'Center-align content', boost: 4 },
  { label: '\\titlerule', type: 'keyword', detail: 'Horizontal rule under section title', boost: 3 },
  { label: '\\bullet', type: 'keyword', detail: 'Bullet symbol', boost: 3 },
  { label: '\\pdfgentounicode=1', type: 'keyword', detail: 'Enable ATS-readable Unicode mapping', boost: 4 },
  { label: '\\pagestyle', type: 'keyword', detail: 'Set page style', boost: 2 },
  { label: '\\fancyhf{}', type: 'keyword', detail: 'Clear header and footer', boost: 2 },
  { label: '\\fancyfoot{}', type: 'keyword', detail: 'Clear footer', boost: 2 },
  { label: '\\titleformat', type: 'keyword', detail: 'Configure section heading style', boost: 2 },
  { label: '\\vcenter', type: 'keyword', detail: 'Vertically center box', boost: 2 },
  { label: '\\hbox', type: 'keyword', detail: 'Horizontal box', boost: 2 },

  // Bundled fontawesome5 icons
  ...FONTAWESOME_ICONS.map((icon) => ({
    label: icon.cmd,
    type: 'variable',
    detail: `Icon: ${icon.detail}`,
    boost: 8,
  })),
];

// Explicit Ctrl+Space trigger outside a `\` matches without the leading backslash
// so CodeMirror's single-character FuzzyMatcher prefix rule keeps the popup open.
const EXPLICIT_COMMAND_COMPLETIONS: readonly Completion[] = COMMAND_COMPLETIONS.map((option) => ({
  ...option,
  label: option.label.startsWith('\\') ? option.label.slice(1) : option.label,
  displayLabel: option.label,
  apply: option.apply ?? option.label,
}));

function isInLatexComment(lineText: string, col: number): boolean {
  for (let i = 0; i < col; i++) {
    if (lineText[i] === '%') {
      // Count consecutive preceding backslashes; even means unescaped comment start
      let backslashes = 0;
      for (let j = i - 1; j >= 0 && lineText[j] === '\\'; j--) {
        backslashes++;
      }
      if (backslashes % 2 === 0) {
        return true;
      }
    }
  }
  return false;
}

function hasOddPrecedingBackslashes(lineText: string, commandStartIndex: number): boolean {
  let backslashes = 0;
  for (let j = commandStartIndex; j >= 0 && lineText[j] === '\\'; j--) {
    backslashes++;
  }
  // An odd count including the command's own `\` means it is not escaped by `\\` (line break).
  return backslashes % 2 === 1;
}

function isUnescapedMatch(textBefore: string, match: RegExpMatchArray): boolean {
  const startIndex = match.index ?? -1;
  return startIndex >= 0 && hasOddPrecedingBackslashes(textBefore, startIndex);
}

/**
 * Returns true when typing a bracket/delimiter immediately after an odd number of
 * backslashes (e.g. `\{`, `\[`, `\(`), so closeBrackets should not insert a closing pair.
 */
export function isEscapedLatexDelimiter(lineText: string, posInLine: number, text: string): boolean {
  if (text !== '(' && text !== '[' && text !== '{' && text !== '$') {
    return false;
  }
  let backslashes = 0;
  for (let i = posInLine - 1; i >= 0 && lineText[i] === '\\'; i--) {
    backslashes++;
  }
  return backslashes % 2 === 1;
}

/**
 * Context-aware LaTeX completion source for CodeMirror 6.
 * Stays quiet during regular resume prose and triggers on `\`, inside
 * `\usepackage{...}`, `\begin{...}`, `\end{...}`, `\input{...}`, or Ctrl+Space.
 */
export function latexCompletionSource(context: CompletionContext): CompletionResult | null {
  const line = context.state.doc.lineAt(context.pos);
  const col = context.pos - line.from;
  const textBefore = line.text.slice(0, col);

  if (isInLatexComment(line.text, col)) {
    return null;
  }

  const nextChar = context.state.doc.sliceString(context.pos, context.pos + 1);

  // 1. \usepackage[...]{pkg1, pkg2...} -> bundled packages only
  const usepackageMatch = textBefore.match(/\\usepackage(?:\[[^\]]*\])?\{([^}]*)$/);
  if (usepackageMatch && isUnescapedMatch(textBefore, usepackageMatch)) {
    const inside = usepackageMatch[1];
    const lastSegment = inside.split(',').pop() ?? '';
    const partial = lastSegment.trimStart();
    const from = context.pos - partial.length;
    if (!/[^a-zA-Z0-9-]/.test(partial)) {
      return {
        from,
        options: BUNDLED_PACKAGES.map((pkg) => ({
          label: pkg.name,
          type: 'namespace',
          detail: pkg.detail,
        })),
        validFor: /^[a-zA-Z0-9-]*$/,
      };
    }
  }

  // 2. \begin{env} -> environment name + matching \end{env}
  const beginMatch = textBefore.match(/\\begin\{([a-zA-Z*]*)$/);
  if (beginMatch && isUnescapedMatch(textBefore, beginMatch)) {
    const partial = beginMatch[1];
    const from = context.pos - partial.length;
    const to = nextChar === '}' ? context.pos + 1 : context.pos;
    return {
      from,
      to,
      options: ENVIRONMENTS.map((env) => {
        const template =
          env.name === 'multicols'
            ? `multicols}{$\{1:4}}\n${env.body.replace('${1}', '${2}')}\n\\end{multicols}`
            : env.name === 'tabular*'
              ? `tabular*}{1.0\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}\n${env.body}\n\\end{tabular*}`
              : env.name === 'tabular'
                ? `tabular}{$\{1:ll}}\n${env.body.replace('${1}', '${2}')}\n\\end{tabular}`
                : `${env.name}}\n${env.body}\n\\end{${env.name}}`;
        return snippetCompletion(template, {
          label: env.name,
          type: 'keyword',
          detail: env.detail,
        });
      }),
    };
  }

  // 3. \end{env}
  const endMatch = textBefore.match(/\\end\{([a-zA-Z*]*)$/);
  if (endMatch && isUnescapedMatch(textBefore, endMatch)) {
    const partial = endMatch[1];
    const from = context.pos - partial.length;
    const to = nextChar === '}' ? context.pos + 1 : context.pos;
    return {
      from,
      to,
      options: ENVIRONMENTS.map((env) => ({
        label: env.name,
        apply: `${env.name}}`,
        type: 'keyword',
        detail: env.detail,
      })),
    };
  }

  // 4. \input{...}
  const inputMatch = textBefore.match(/\\input\{([^}]*)$/);
  if (inputMatch && isUnescapedMatch(textBefore, inputMatch)) {
    const partial = inputMatch[1];
    const from = context.pos - partial.length;
    return {
      from,
      options: [
        {
          label: 'glyphtounicode',
          type: 'file',
          detail: 'ATS Unicode glyph mapping',
        },
      ],
      validFor: /^[a-zA-Z0-9_-]*$/,
    };
  }

  // 5. LaTeX command starting with an unescaped backslash
  const cmdMatch = textBefore.match(/\\[a-zA-Z*]*$/);
  if (cmdMatch && isUnescapedMatch(textBefore, cmdMatch)) {
    return {
      from: context.pos - cmdMatch[0].length,
      options: COMMAND_COMPLETIONS,
      validFor: /^\\[a-zA-Z*]*$/,
    };
  }

  // 6. Explicit trigger (Ctrl+Space) outside a backslash opens top commands & macros.
  // Typing `\` fails validFor and immediately re-queries branch 5 (cmdMatch) above.
  if (context.explicit) {
    return {
      from: context.pos,
      options: EXPLICIT_COMMAND_COMPLETIONS,
      validFor: /^[a-zA-Z*]*$/,
      getMatch: (completion, matched = []) =>
        completion.displayLabel?.startsWith('\\') && !completion.label.startsWith('\\')
          ? matched.map((index) => index + 1)
          : matched,
    };
  }

  return null;
}
