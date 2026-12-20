import { renderToStaticMarkup } from "react-dom/server";
import { WalletProvider } from "../src/hooks/useWallet";
import { Phone } from "../src/components/templates/Phone";
export function render(name, dark) {
  return renderToStaticMarkup(
    <WalletProvider initial={{ dark }}>
      <Phone name={name} />
    </WalletProvider>,
  );
}
