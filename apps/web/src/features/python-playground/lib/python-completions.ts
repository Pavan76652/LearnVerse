export const PYTHON_BUILTINS = [
  'print',
  'len',
  'range',
  'int',
  'str',
  'float',
  'list',
  'dict',
  'set',
  'tuple',
  'bool',
  'input',
  'sum',
  'min',
  'max',
  'sorted',
  'enumerate',
  'zip',
  'map',
  'filter',
  'any',
  'all',
  'abs',
  'round',
  'type',
  'isinstance',
  'open',
];

export const PYTHON_SNIPPETS = [
  {
    label: 'for loop',
    insertText: 'for ${1:item} in ${2:items}:\n    ${3:pass}',
    documentation: 'Iterate over a sequence',
  },
  {
    label: 'while loop',
    insertText: 'while ${1:condition}:\n    ${2:pass}',
    documentation: 'Loop while condition is true',
  },
  {
    label: 'if else',
    insertText: 'if ${1:condition}:\n    ${2:pass}\nelse:\n    ${3:pass}',
    documentation: 'Conditional branch',
  },
  {
    label: 'def function',
    insertText: 'def ${1:name}(${2:args}):\n    """${3:docstring}"""\n    ${4:pass}',
    documentation: 'Define a function',
  },
  {
    label: 'class',
    insertText: 'class ${1:Name}:\n    def __init__(self, ${2:args}):\n        ${3:pass}',
    documentation: 'Define a class',
  },
  {
    label: 'try except',
    insertText: 'try:\n    ${1:pass}\nexcept ${2:Exception} as e:\n    ${3:pass}',
    documentation: 'Handle exceptions',
  },
  {
    label: 'list comprehension',
    insertText: '[${1:x} for ${2:x} in ${3:items}]',
    documentation: 'Build a list from an iterable',
  },
  {
    label: 'dict comprehension',
    insertText: '{${1:k}: ${2:v} for ${3:k}, ${4:v} in ${5:items}}',
    documentation: 'Build a dictionary from an iterable',
  },
  {
    label: 'main guard',
    insertText: 'if __name__ == "__main__":\n    ${1:main()}',
    documentation: 'Script entry point',
  },
];

export function detectPythonSyntaxIssues(source: string): Array<{ line: number; message: string }> {
  const issues: Array<{ line: number; message: string }> = [];
  const lines = source.split('\n');
  let parens = 0;
  let brackets = 0;
  let braces = 0;

  lines.forEach((line, index) => {
    const lineNo = index + 1;
    const trimmed = line.trim();
    if (trimmed.endsWith(':') && !/^\s*(#|def |class |if |elif |else:|for |while |try:|except|finally:|with )/.test(trimmed)) {
      if (/:\s*$/.test(trimmed) && !trimmed.startsWith('#')) {
        // possible missing block on previous logic line - skip noisy heuristics
      }
    }
    for (const ch of line) {
      if (ch === '(') parens += 1;
      if (ch === ')') parens -= 1;
      if (ch === '[') brackets += 1;
      if (ch === ']') brackets -= 1;
      if (ch === '{') braces += 1;
      if (ch === '}') braces -= 1;
    }
    if (parens < 0) {
      issues.push({ line: lineNo, message: 'Unmatched closing parenthesis' });
      parens = 0;
    }
    if (brackets < 0) {
      issues.push({ line: lineNo, message: 'Unmatched closing bracket' });
      brackets = 0;
    }
    if (braces < 0) {
      issues.push({ line: lineNo, message: 'Unmatched closing brace' });
      braces = 0;
    }
  });

  if (parens > 0) issues.push({ line: lines.length, message: 'Unclosed parenthesis' });
  if (brackets > 0) issues.push({ line: lines.length, message: 'Unclosed bracket' });
  if (braces > 0) issues.push({ line: lines.length, message: 'Unclosed brace' });

  return issues;
}
