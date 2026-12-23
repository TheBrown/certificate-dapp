import { createConfig, http } from "wagmi";
import { bscTestnet } from "wagmi/chains";
import { injected } from "wagmi/connectors";

export const config = createConfig({
  chains: [bscTestnet],
  connectors: [injected()],
  transports: {
    // Official BSC Testnet RPC from docs.bnbchain.org
    [bscTestnet.id]: http("https://bsc-testnet-dataseed.bnbchain.org"),
  },
});

declare module "wagmi" {
  interface Register {
    config: typeof config;
  }
}
