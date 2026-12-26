import * as React from 'react';
import * as ReactDOM from 'react-dom';
import * as ReactDOMClient from 'react-dom/client';
import * as JsxRuntime from 'react/jsx-runtime';

const modules: Record<string, unknown> = {
  react: React,
  'react-dom': ReactDOM,
  'react-dom/client': ReactDOMClient,
  'react/jsx-runtime': JsxRuntime,
};

Object.assign(globalThis, {
  IS_REACT_ACT_ENVIRONMENT: true,
  __lcModules: modules,
  __lcAct: React.act,
  async __lcMount(element: HTMLElement, App: React.ComponentType) {
    const root = ReactDOMClient.createRoot(element);
    await React.act(async () => root.render(React.createElement(App)));
  },
});
