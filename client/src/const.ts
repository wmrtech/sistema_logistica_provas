export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// Generate login URL pointing directly to our local backend bypass
export const getLoginUrl = () => {
  // Em vez de montar uma URL complexa para o portal externo,
  // apenas retornamos o caminho para a nossa rota local de "fake login".
  return `${window.location.origin}/api/oauth/callback`;
};