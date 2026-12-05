/// <reference types="astro/client" />
import type { Env, Owner } from './lib/types';

declare global {
  namespace App {
    interface Locals {
      env: Env;
      owner: Owner | null;
    }
  }
}

declare module 'cloudflare:workers' {
  export const env: Record<string, unknown>;
}

export {};
