import { FastifyInstance } from "fastify";
import z from "zod";

import { ExchangeServices } from "../../services/exchanges";

const servicesSchema = {
  response: {
    200: z.record(z.string(), z.object({ url: z.string() })),
  },
};

const router = async (fastify: FastifyInstance) => {
  const provider = fastify.zodRouter();

  provider.get("/", { schema: servicesSchema }, (_, reply) => {
    const services = Object.entries(ExchangeServices).reduce<Record<string, { url: string }>>(
      (acc, [key, value]) => {
        acc[key] = { url: value.url };

        return acc;
      },
      {},
    );

    reply.send(services);
  });
};

export default router;
