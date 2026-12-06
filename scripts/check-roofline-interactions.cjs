/* Drive the real drawing component's handlers without a browser or customer data. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const state = [];
let cursor = 0;
const moduleUnderTest = { exports: {} };
const source = fs.readFileSync(path.join(__dirname, '../src/components/lighting/RooflinePreview.tsx'), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
vm.runInThisContext(`(function(require,module,exports){${code}\n})`)((name) => name === 'react' ? {
  useState(initial) {
    const i = cursor++;
    if (!(i in state)) state[i] = initial;
    return [state[i], (next) => { state[i] = typeof next === 'function' ? next(state[i]) : next; }];
  },
} : require(name), moduleUnderTest, moduleUnderTest.exports);
let lines = [];
const props = { photo: '/test.jpg', rooflines: lines, editable: true, onChange: (next) => { lines = next; }, onPhoto: () => { lines = []; } };
function nodes(tree) {
  if (!tree || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  return [tree, ...nodes(tree.props?.children)];
}
function render() { cursor = 0; return nodes(moduleUnderTest.exports.RooflinePreview({ ...props, rooflines: lines })); }
function label(node) { return (Array.isArray(node.props.children) ? node.props.children : [node.props.children]).filter((x) => typeof x === 'string').join(''); }
function press(text) { const button = render().find((node) => node.type === 'button' && label(node) === text); assert.ok(button, text); button.props.onClick(); }
function tap(x, y) {
  render().find((node) => node.type === 'svg').props.onClick({ clientX: x * 100, clientY: y * 100, currentTarget: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }) } });
}
tap(.1, .2); tap(.3, .4); tap(.6, .7); tap(.8, .9);
assert.deepEqual(lines, [[{x:.1,y:.2},{x:.3,y:.4}], [{x:.6,y:.7},{x:.8,y:.9}]], 'each pair resets; no connection between segments');
press('Undo point'); tap(.9, .9);
assert.equal(lines.length, 2);
assert.deepEqual(lines[1], [{x:.6,y:.7},{x:.9,y:.9}], 'undo reopens the last endpoint');
press('Connected roofline'); tap(.1,.1); tap(.2,.2); tap(.3,.3);
assert.equal(lines[2].length, 3, 'connected mode still supports corners');
press('Finish line'); tap(.4,.4); tap(.5,.5);
assert.equal(lines.length, 4, 'Finish line starts a separate roof section');
press('Clear rooflines'); assert.deepEqual(lines, []);
press('Separate segments'); tap(.1,.1);
render().find((node) => node.type === 'input' && node.props.type === 'file').props.onChange({ target: { files: [{}] } });
tap(.2,.2); tap(.3,.3); tap(.4,.4); tap(.5,.5);
assert.deepEqual(lines.map((line) => line.length), [2,2], 'changing the photo resets drawing state');
tap(2,-1);
assert.deepEqual(lines[2][0], {x:1,y:0}, 'coordinates stay within the photograph');
console.log('PASS: separate segments, undo, connected corners, finish, clear, photo reset and bounds.');
