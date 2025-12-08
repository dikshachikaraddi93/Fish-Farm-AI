import { createServer } from "vite";

const start = async () => {
  const server = await createServer({
    server: {
      host: true,
      port: 80,  // runs on http://localhost
    },
  });
  await server.listen();
  console.log("Vite running on http://localhost");
};

start();
