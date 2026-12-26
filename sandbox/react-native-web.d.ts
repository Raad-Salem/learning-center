declare module 'react-native-web' {
  export const AppRegistry: {
    registerComponent(name: string, get: () => unknown): void;
    runApplication(name: string, options: { rootTag: HTMLElement }): void;
  };
}
