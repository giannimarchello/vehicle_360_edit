/// <reference types="vite/client" />

import type { ComponentType } from "react";

declare module "react-js-loader" {
  const Loader: ComponentType<{
    type?: string;
    bgColor?: string;
    title?: string;
    color?: string;
    size?: number;
  }>;
  export default Loader;
}

declare module "*.json" {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const value: any;
  export default value;
}
