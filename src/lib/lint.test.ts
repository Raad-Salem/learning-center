import { describe, expect, it } from 'vitest';
import { lintPage } from './lint.ts';

const real = ['color', 'background', 'margin', 'font-size', 'width', 'border'];
const known = {
  tag: (name: string) => !['hedaer', 'buton'].includes(name),
  css: (property: string, value: string) => real.includes(property) && !['blu', '20'].includes(value),
};
const lint = (code: string) => lintPage(code, known).map((n) => `${n.line} ${n.text}`);

describe('lintPage', () => {
  it('accepts a sound page, optional closing tags and drawings included', () => {
    expect(lint('<!doctype html>\n<html><body><ul><li>a<li>b</ul><p>x<br><img src=a><svg><path d="M0 0"/></svg></body></html>')).toEqual([]);
    expect(lint('<style>\n/* color: blu; } */\n@media (width > 3px) { .a:hover, a::before { color: red; background: url("a;b}.png") } }\n@font-face { font-family: X; src: url(x) }\n.a { --x: 5; width: var(--x) }\n</style>')).toEqual([]);
  });

  it('finds tags that are not closed, not open, not finished or not real', () => {
    expect(lint('<div>\n<strong>a</div>')[0]).toMatch(/^2 .*`<strong>` فُتح ولم يُغلق/);
    expect(lint('<p>a</b></p>')[0]).toContain('`</b>` يغلق شيئًا غير مفتوح');
    expect(lint('<h1>a</h1>\n<div class="a"')[0]).toMatch(/^2 .*ينقصه `>`/);
    expect(lint('<buton>a</buton>')[0]).toContain('`<button>`');
    expect(lint('<p class=".card">a</p>')[0]).toContain('`class="card"`');
  });

  it('finds CSS the browser would skip in silence', () => {
    expect(lint('<style>\n.a {\n  colr: red;\n  color: blu;\n}\n</style>')).toEqual([expect.stringMatching(/^3 .*هل قصدت `color`/), expect.stringMatching(/^4 .*`blu` لا تناسب `color`/)]);
    expect(lint('<style>.a { color: red\n background: red; }</style>')[0]).toContain('الفاصلة المنقوطة');
    expect(lint('<style>.a { width: 20; }</style>')[0]).toContain('`20px`');
    expect(lint('<style>.a { color: red; </style>')[0]).toContain('لم يُغلق');
    expect(lint('<p style="colr: red">a</p>')[0]).toContain('`color`');
  });
});
