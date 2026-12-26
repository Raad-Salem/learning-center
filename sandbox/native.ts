import * as React from 'react';
import * as ReactNative from 'react-native-web';

Object.assign(globalThis, {
  IS_REACT_ACT_ENVIRONMENT: true,
  __lcModules: { react: React, 'react-native': ReactNative },
  __lcAct: React.act,
  async __lcMount(element: HTMLElement, App: React.ComponentType) {
    await React.act(async () => {
      ReactNative.AppRegistry.registerComponent('App', () => App);
      ReactNative.AppRegistry.runApplication('App', { rootTag: element });
    });
  },
});
