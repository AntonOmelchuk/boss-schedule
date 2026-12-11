import DiscordIcon from "../../components/SVG/DiscordIcon";
import {
  beginDiscordLogin,
  beginMarketplaceDiscordLogin,
} from "../../constants/auth";
import useTranslation from "../../hooks/useTranslation";

const DiscordAuthButton = ({ returnToMarketplace }) => {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      onClick={
        returnToMarketplace
          ? beginMarketplaceDiscordLogin
          : () => beginDiscordLogin()
      }
      className="flex items-center gap-2 bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold
        text-xs px-3.5 py-2 rounded-xl shadow-lg shadow-[#5865F2]/20 transition transform active:scale-95"
    >
      <DiscordIcon />
      <span>{t.login}</span>
    </button>
  );
};

export default DiscordAuthButton;
