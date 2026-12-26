import { javascriptLanguage } from '@codemirror/lang-javascript';
import type { SyntaxNode } from '@lezer/common';

const LOOPS = ['ForStatement', 'WhileStatement', 'DoStatement'];
const FUNCTIONS = ['FunctionDeclaration', 'FunctionExpression', 'ArrowFunction', 'MethodDeclaration'];
const CONTAINERS = ['Script', 'Block', 'SwitchBody', 'CatchClause', ...LOOPS, ...FUNCTIONS];

const children = (node: SyntaxNode) => {
  const all: SyntaxNode[] = [];
  for (let child = node.firstChild; child; child = child.nextSibling) all.push(child);
  return all;
};
const isStatement = (node: SyntaxNode) => /Statement$/.test(node.name) || node.name === 'VariableDeclaration' || node.name === 'Block';

/**
 * Adds a call before every statement that reports the line and the variables it can see.
 * Everything is added inside existing lines, so line numbers in errors stay right.
 */
export function instrument(code: string): string {
  const inserts: { at: number; text: string }[] = [];
  const text = (node: SyntaxNode) => code.slice(node.from, node.to);
  const lineOf = (at: number) => code.slice(0, at).split('\n').length;

  const step = (line: number, place: string, names: string[]) =>
    `__lcStep(${line}, ${JSON.stringify(place)}, () => [${names.map((n) => `[${JSON.stringify(n)}, () => ${n}]`).join(', ')}]);`;

  /** Names declared in this container itself, not in the ones nested inside it. */
  const declared = (container: SyntaxNode): string[] => {
    const names: string[] = [];
    const look = (node: SyntaxNode) => {
      for (const child of children(node)) {
        if (child.name === 'VariableDefinition' && !/^(Function|Class)/.test(node.name)) names.push(text(child));
        else if (!CONTAINERS.includes(child.name) && !/^Class/.test(child.name)) look(child);
      }
    };
    look(container);
    return names;
  };

  const functionName = (node: SyntaxNode): string => {
    const own = node.getChild('VariableDefinition') ?? node.getChild('PropertyDefinition');
    if (own) return text(own);
    const before = node.parent?.name === 'VariableDeclaration' ? node.prevSibling?.prevSibling : undefined;
    return before?.name === 'VariableDefinition' ? text(before) : 'دالة بلا اسم';
  };

  const visit = (node: SyntaxNode, scope: string[], place: string) => {
    const inside = CONTAINERS.includes(node.name) ? [...new Set([...declared(node), ...scope])] : scope;
    const where = FUNCTIONS.includes(node.name) ? functionName(node) : place;
    const listed = ['Script', 'Block', 'SwitchBody'].includes(node.name);
    for (const child of children(node)) {
      const bare = !listed && (LOOPS.includes(node.name) || node.name === 'IfStatement') && isStatement(child) && child.name !== 'Block';
      if (listed || bare) {
        // Declarations of functions run before anything else, so there is no moment to show.
        if (isStatement(child) && child.name !== 'Block' && child.name !== 'LabeledStatement') inserts.push({ at: child.from, text: `${bare ? '{' : ''}${step(lineOf(child.from), where, inside)}` });
      }
      visit(child, inside, where);
      // Coming back to the loop's own line is what shows its counter moving.
      const again = LOOPS.includes(node.name) ? `;${step(lineOf(node.from), where, inside)}` : '';
      if (bare) inserts.push({ at: child.to, text: `${again}}` });
      else if (again && child.name === 'Block') inserts.push({ at: child.to - 1, text: again });
    }
  };
  const tree = javascriptLanguage.parser.parse(code).topNode;
  visit(tree, [], '');

  let out = '';
  let at = 0;
  for (const insert of inserts.map((x, i) => ({ ...x, i })).sort((a, b) => a.at - b.at || a.i - b.i)) {
    out += code.slice(at, insert.at) + insert.text;
    at = insert.at;
  }
  return `${out + code.slice(at)}\n;${step(0, '', declared(tree))}`;
}
