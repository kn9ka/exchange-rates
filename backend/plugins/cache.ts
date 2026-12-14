"use strict";

import { FastifyInstance } from "fastify";
import fp from "fastify-plugin";

const cache = require("abstract-cache")({
  useAwait: true,
});

const plugin = fp((fastify: FastifyInstance, _, done) => {
  fastify.decorate("abscache", cache);
  done();
});

export default plugin;

type CacheItem<T> = {
  item: T;
  stored: number;
  ttl: number;
};

declare module "fastify" {
  interface FastifyInstance {
    abscache: {
      get<T>(key: string): Promise<CacheItem<T>>;
      set<T>(key: string, value: T, timeout: number): Promise<unknown>;
    };
  }
}
