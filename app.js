/* global ethers, gsap */

const APP_CONFIG = {
  defaultConfirmations: 1,
  monadMainnetChainId: 143,
  nativeTransferGasLimit: 21000n,
  transferHistoryLimit: 12,
  coingeckoBaseUrl: "https://api.coingecko.com/api/v3",
  coinbaseExchangeBaseUrl: "https://api.exchange.coinbase.com",
  dexScreenerBaseUrl: "https://api.dexscreener.com/latest/dex",
  lifiBaseUrl: "https://li.quest/v1",
  openOceanBaseUrl: "https://open-api.openocean.finance/v4",
  binanceFuturesRestBaseUrl: "https://fapi.binance.com/fapi/v1",
  marketPollMs: 15000,
  marketRefreshMs: 300000,
  marketReconnectMs: 5000,
  marketMaxPoints: 90,
  marketMaxCandles: 36,
  portfolioChartMaxPoints: 48,
  detailChartLimit: 300,
  detailPollMs: 15000,
  binanceFuturesMarketStreamUrl:
    "wss://fstream.binance.com/market/stream?streams=btcusdt@ticker/ethusdt@ticker/solusdt@ticker/btcusdt@kline_1m/ethusdt@kline_1m/solusdt@kline_1m",
  binanceFuturesWsBaseUrl: "wss://fstream.binance.com/market/ws",
  monadCoinbaseProductIds: ["MON-USD", "MON-USDC"],
  trackedMarketIds: ["bitcoin", "monad", "ethereum", "solana"],
  marketStreamSymbols: {
    BTCUSDT: "bitcoin",
    ETHUSDT: "ethereum",
    SOLUSDT: "solana",
  },
  marketSymbolsById: {
    bitcoin: "BTCUSDT",
    ethereum: "ETHUSDT",
    solana: "SOLUSDT",
  },
  detailTimeframes: [
    { label: "1m", interval: "1m" },
    { label: "3m", interval: "3m" },
    { label: "5m", interval: "5m" },
    { label: "15m", interval: "15m" },
    { label: "30m", interval: "30m" },
    { label: "1h", interval: "1h" },
    { label: "4h", interval: "4h" },
    { label: "1d", interval: "1d" },
    { label: "1w", interval: "1w" },
    { label: "1M", interval: "1M" },
  ],
  explorerApiKey: "REPLACE_WITH_MONAD_EXPLORER_API_KEY",
  alchemyApiKeys: {
    143: "REPLACE_WITH_ALCHEMY_MONAD_MAINNET_KEY",
  },
  supportedChains: {
    143: {
      name: "Monad Mainnet",
      shortName: "Monad Mainnet",
      symbol: "MON",
      decimals: 18,
      nativeCoinId: null,
      coingeckoPlatform: null,
      alchemyNetwork: null,
      explorerChainId: "143",
      explorerType: "custom",
      chainHex: "0x8f",
      rpcUrls: ["https://rpc.monad.xyz"],
      blockExplorerUrls: ["https://monadvision.com"],
    },
  },
};

const TRADE_CONFIG = {
  aggregatorChain: "monad",
  defaultOutputSymbol: "USDC",
  slippagePercent: 1,
  nativeAddress: "0x0000000000000000000000000000000000000000",
  tokens: {
    MON: {
      address: "0x0000000000000000000000000000000000000000",
      decimals: 18,
      symbol: "MON",
    },
    USDC: {
      address: "0x754704Bc059F8C67012fEd69BC8A327a5aafb603",
      decimals: 6,
      symbol: "USDC",
    },
    WMON: {
      address: "0x3bd359C1119dA7Da1D913D1C4D2B7c461115433A",
      decimals: 18,
      symbol: "WMON",
    },
    WETH: {
      address: "0xEE8c0E9f1BFFb4Eb878d8f15f368A02a35481242",
      decimals: 18,
      symbol: "WETH",
    },
  },
};

const BRIDGE_CONFIG = {
  defaultDestination: "BASE",
  slippagePercent: 0.01,
  fromChainId: 143,
  fromToken: "0x0000000000000000000000000000000000000000",
  destinations: {
    BASE: {
      chainId: 8453,
      label: "Base",
      outputSymbol: "ETH",
      toToken: "0x0000000000000000000000000000000000000000",
    },
    ETH: {
      chainId: 1,
      label: "Ethereum",
      outputSymbol: "ETH",
      toToken: "0x0000000000000000000000000000000000000000",
    },
    ARB: {
      chainId: 42161,
      label: "Arbitrum",
      outputSymbol: "ETH",
      toToken: "0x0000000000000000000000000000000000000000",
    },
  },
};

const STORAGE_KEYS = {
  recentTransfers: "simple-recent-transfers",
  sessionMode: "simple-session-mode",
};

const DEMO_PORTFOLIO = {
  totalBalanceUsd: 24650.75,
  nativeBalance: 2.45,
  nativePriceUsd: 3752.45,
  nativeSymbol: "MON",
  tokens: [
    { name: "Wrapped Monad", symbol: "WMON", balanceFormatted: 2.45, priceUsd: 3752.45, usdValue: 9193.5, change24h: 3.25, theme: "eth" },
    { name: "Wrapped Bitcoin", symbol: "WBTC", balanceFormatted: 0.085, priceUsd: 67890.12, usdValue: 5770.66, change24h: 2.15, theme: "btc" },
    { name: "USD Coin", symbol: "USDC", balanceFormatted: 1250, priceUsd: 1.0, usdValue: 1250, change24h: 0.02, theme: "arb" },
    { name: "Chainlink", symbol: "LINK", balanceFormatted: 82, priceUsd: 18.45, usdValue: 1512.9, change24h: 6.25, theme: "link" },
  ],
  transactions: [
    { hash: "0xdemo1", title: "Received MON", subtitle: "0x8a2f...6d4e", amountLabel: "+1.250 MON", positive: true, timestampMs: Date.now() - 2 * 60000, typeClass: "receive" },
    { hash: "0xdemo2", title: "Swap MON to USDC", subtitle: "Route optimized", amountLabel: "+1,875.12 USDC", positive: true, timestampMs: Date.now() - 15 * 60000, typeClass: "swap" },
    { hash: "0xdemo3", title: "Sent MON", subtitle: "0x07c8...a3b1", amountLabel: "-0.250 MON", positive: false, timestampMs: Date.now() - 60 * 60000, typeClass: "send" },
    { hash: "0xdemo4", title: "Received USDC", subtitle: "0x9f1e...b2c4", amountLabel: "+2,500 USDC", positive: true, timestampMs: Date.now() - 3 * 60 * 60000, typeClass: "receive" },
  ],
};

const MONAD_LOGO_ASSET_PATH = "assets/monad-logo.png";

const TOKEN_LOGO_URLS = {
  BTC: "https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/btc.png",
  ETH: "https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/eth.png",
  LINK: "https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/link.png",
  MON: MONAD_LOGO_ASSET_PATH,
  SOL: "https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/sol.png",
  USDC: "https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/usdc.png",
  WBTC: "https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/btc.png",
  WETH: "https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/eth.png",
  WMON: MONAD_LOGO_ASSET_PATH,
  WSOL: "https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/sol.png",
};

let walletProvider = null;
let provider = null;
let signer = null;
let connectedAccount = null;
let connectedChainId = null;
let currentChainConfig = null;
let currentPortfolio = null;
let dashboardVisible = false;
let isDemoMode = false;
let toastTimer = null;
let currentActionMode = "send";
let selectedWalletId = "metamask";
let marketRefreshTimer = null;
let marketPollTimer = null;
let marketSocket = null;
let marketReconnectTimer = null;
const marketState = new Map();
let portfolioChart = null;
let portfolioChartSeries = null;
let portfolioChartResizeHandler = null;
const portfolioChartHistory = [];
let demoPortfolioBaseTotal = 0;
let detailChart = null;
let detailCandlesSeries = null;
let detailVolumeSeries = null;
let detailEmaFastSeries = null;
let detailEmaSlowSeries = null;
let detailChartResizeHandler = null;
let detailStreamSocket = null;
let detailStreamReconnectTimer = null;
let detailPollTimer = null;
const detailChartState = {
  marketId: null,
  symbol: null,
  interval: "15m",
  candles: [],
  feedLabel: "Data: Live chart source",
  showEMA: true,
  showLevels: true,
  supportLine: null,
  resistanceLine: null,
};

const UI = {
  appShell: document.querySelector(".app-shell"),
  loginScreen: document.querySelector("#login-screen") || document.querySelector(".connect-screen"),
  dashboard: document.querySelector("#dashboard") || document.querySelector(".dashboard-screen"),
  connectButton: document.querySelector("#connect-btn") || document.querySelector(".connect-actions .primary-btn"),
  demoButton: document.querySelector("#demo-btn") || document.querySelector(".connect-actions .ghost-btn"),
  manageWalletButton: document.querySelector("#manage-wallet-btn") || document.querySelector(".sidebar-card .ghost-btn"),
  focusTransferButton: document.querySelector("#focus-transfer-btn") || document.querySelector(".dashboard-actions .primary-btn"),
  networkBadge: document.querySelector("#network-badge") || document.querySelector(".dashboard-actions .icon-btn"),
  connectStatus: document.querySelector(".wallet-core span"),
  walletAddressTargets: Array.from(document.querySelectorAll("#wallet-address, .sidebar-card strong")),
  homeView: document.querySelector('[data-view="home"]'),
  tokensView: document.querySelector('[data-view="tokens"]'),
  historyView: document.querySelector('[data-view="history"]'),
  totalBalance: document.querySelector("#total-balance") || document.querySelector(".balance-card h3"),
  balanceSubtitle: document.querySelector("#balance-subtitle") || document.querySelector(".gain-text"),
  metricLabels: Array.from(document.querySelectorAll(".metric-box span")),
  metricValues: Array.from(document.querySelectorAll(".metric-box strong")),
  tokenTable: document.querySelector(".token-table"),
  historyList: document.querySelector(".history-list"),
  sendForm: document.querySelector("#send-form") || document.querySelector(".trade-form"),
  amountInput: document.querySelector("#send-amount") || document.querySelector('.trade-form input[name="amount"]'),
  assetInput: document.querySelector("#send-asset") || document.querySelector('.trade-form input[name="asset"]'),
  recipientInput: document.querySelector("#recipient") || document.querySelector('.trade-form input[name="recipient"]'),
  amountLabel: document.querySelector("#send-amount")?.closest("label")?.querySelector("span"),
  assetLabel: document.querySelector("#send-asset")?.closest("label")?.querySelector("span"),
  recipientLabel: document.querySelector("#recipient")?.closest("label")?.querySelector("span"),
  sendSubmitButton: document.querySelector("#send-submit-btn") || document.querySelector(".trade-form .primary-btn"),
  walletOptions: Array.from(document.querySelectorAll("[data-wallet-id]")),
  formRateValue: document.querySelector(".form-meta div:first-child strong"),
  formFeeValue: document.querySelector(".form-meta div:last-child strong"),
  chartPanel: document.querySelector(".chart-panel"),
  chartSurface: document.querySelector("#portfolio-chart") || document.querySelector(".chart-surface"),
  navItems: Array.from(document.querySelectorAll(".sidebar-nav .nav-item")),
  actionTabs: Array.from(document.querySelectorAll(".quick-actions .tab")),
  viewAllTokensLink: document.querySelector(".token-card .section-head a"),
  exportHistoryLink: document.querySelector(".history-card .section-head a"),
  tokensRefreshButton: document.querySelector("#tokens-refresh-btn"),
  historyRefreshButton: document.querySelector("#history-refresh-btn"),
  refreshMarketsLink: document.querySelector("#refresh-markets"),
  marketCards: Array.from(document.querySelectorAll("[data-market-card]")),
  alertsButton: Array.from(document.querySelectorAll(".dashboard-actions .icon-btn")).find((button) =>
    button.textContent.trim().toLowerCase().includes("alert")
  ),
};

document.addEventListener("DOMContentLoaded", () => {
  initializeApp();
});

function initializeApp() {
  normalizeMarkup();
  installToast();
  installAppModal();
  installDetailChartModal();
  ensurePortfolioChart();
  bindEvents();
  setPageView("home");
  primeAnimationState();
  setDisconnectedState();
  void restoreAuthorizedSession();
  void refreshMarketCharts();
  startMarketPriceStream();
  startSupplementalMarketPolling();
  marketRefreshTimer = window.setInterval(refreshMarketCharts, APP_CONFIG.marketRefreshMs);
}

function normalizeMarkup() {
  if (UI.sendForm) {
    UI.sendForm.setAttribute("novalidate", "true");
  }

  if (UI.amountInput) {
    UI.amountInput.name = "amount";
    UI.amountInput.inputMode = "decimal";
    UI.amountInput.placeholder = "0.0500";
    UI.amountInput.autocomplete = "off";
  }

  if (UI.assetInput) {
    UI.assetInput.name = "asset";
    UI.assetInput.readOnly = true;
    UI.assetInput.value = "MON";
  }

  if (UI.recipientInput) {
    UI.recipientInput.name = "recipient";
    UI.recipientInput.autocomplete = "off";
  }

  if (UI.sendSubmitButton) {
    UI.sendSubmitButton.type = "submit";
    UI.sendSubmitButton.textContent = "Send Native Token";
  }
}

function bindEvents() {
  UI.connectButton?.addEventListener("click", connectWallet);
  UI.demoButton?.addEventListener("click", enableDemoMode);
  UI.walletOptions.forEach((button) => {
    button.addEventListener("click", () => selectWalletOption(button.dataset.walletId));
  });
  UI.manageWalletButton?.addEventListener("click", openSettingsModal);
  UI.focusTransferButton?.addEventListener("click", () => {
    setActiveNav("trade");
    setPageView("history");
    setActionMode("send");
    UI.sendForm?.scrollIntoView({ behavior: "smooth", block: "center" });
    UI.amountInput?.focus({ preventScroll: true });
  });
  UI.sendForm?.addEventListener("submit", handleSendFormSubmit);
  UI.amountInput?.addEventListener("input", updateActionQuotePreview);
  UI.recipientInput?.addEventListener("input", updateActionQuotePreview);
  UI.viewAllTokensLink?.addEventListener("click", handleViewAllTokens);
  UI.exportHistoryLink?.addEventListener("click", handleExportHistory);
  UI.tokensRefreshButton?.addEventListener("click", handleTokensRefresh);
  UI.historyRefreshButton?.addEventListener("click", handleHistoryRefresh);
  UI.refreshMarketsLink?.addEventListener("click", handleRefreshMarkets);
  UI.alertsButton?.addEventListener("click", handleAlertsClick);
  UI.networkBadge?.addEventListener("click", handleNetworkBadgeClick);
  UI.marketCards.forEach((card) => {
    card.addEventListener("click", () => openDetailChart(card.dataset.marketCard));
  });

  bindSidebarNavigation();
  bindActionTabs();

  selectWalletOption(selectedWalletId);
  walletProvider = pickInjectedProvider(selectedWalletId);

  if (walletProvider?.on) {
    walletProvider.on("accountsChanged", handleAccountsChanged);
    walletProvider.on("chainChanged", handleChainChanged);
  }
}

function bindSidebarNavigation() {
  const routes = ["dashboard", "portfolio", "tokens", "history", "trade", "settings"];

  UI.navItems.forEach((item, index) => {
    const route = item.textContent.trim().toLowerCase() || routes[index];
    item.href = `#${route}`;
    item.dataset.route = route;
    item.addEventListener("click", (event) => {
      event.preventDefault();
      handleSidebarRoute(route);
    });
  });
}

function bindActionTabs() {
  UI.actionTabs.forEach((tab) => {
    const mode = tab.textContent.trim().toLowerCase();
    tab.type = "button";
    tab.dataset.mode = mode;
    tab.addEventListener("click", () => setActionMode(mode));
  });

  setActionMode("send");
}

function setPageView(viewName) {
  const normalized = ["home", "tokens", "history"].includes(viewName) ? viewName : "home";

  UI.homeView?.classList.toggle("is-active", normalized === "home");
  UI.tokensView?.classList.toggle("is-active", normalized === "tokens");
  UI.historyView?.classList.toggle("is-active", normalized === "history");
}

function selectWalletOption(walletId = "metamask") {
  selectedWalletId = walletId;
  walletProvider = pickInjectedProvider(selectedWalletId);

  UI.walletOptions.forEach((button) => {
    button.classList.toggle("active", button.dataset.walletId === selectedWalletId);
  });

  const label = getWalletOption(selectedWalletId)?.label || "Wallet";
  updateConnectionStatus(walletProvider ? `${label} selected.` : `${label} not detected.`);

  if (UI.connectButton) {
    UI.connectButton.textContent = `Connect ${label}`;
  }
}

function pickInjectedProvider(walletId = selectedWalletId) {
  const providers = getInjectedProviders();
  const option = getWalletOption(walletId);

  if (!option) {
    return providers[0] || null;
  }

  if (option.getProvider) {
    const directProvider = option.getProvider();

    if (directProvider) {
      return directProvider;
    }
  }

  return providers.find(option.match) || null;
}

function getInjectedProviders() {
  if (!window.ethereum) {
    return [];
  }

  return Array.isArray(window.ethereum.providers) && window.ethereum.providers.length
    ? window.ethereum.providers
    : [window.ethereum];
}

function getWalletOption(walletId) {
  const walletOptions = {
    backpack: {
      label: "Backpack",
      installUrl: "https://www.backpack.app/download",
      match: (item) => Boolean(item?.isBackpack),
      getProvider: () => window.backpack?.ethereum || null,
    },
    coinbase: {
      label: "Coinbase",
      installUrl: "https://www.coinbase.com/wallet/downloads",
      match: (item) => Boolean(item?.isCoinbaseWallet),
    },
    metamask: {
      label: "MetaMask",
      installUrl: "https://metamask.io/download/",
      match: (item) => Boolean(item?.isMetaMask && !item?.isRabby && !item?.isBackpack),
    },
    phantom: {
      label: "Phantom",
      installUrl: "https://phantom.com/download",
      match: (item) => Boolean(item?.isPhantom),
      getProvider: () => window.phantom?.ethereum || null,
    },
    rabby: {
      label: "Rabby",
      installUrl: "https://rabby.io/",
      match: (item) => Boolean(item?.isRabby),
    },
    walletconnect: {
      label: "WalletConnect",
      installUrl: "https://walletconnect.com/",
      match: () => false,
    },
  };

  return walletOptions[walletId] || walletOptions.metamask;
}

function handleSidebarRoute(route) {
  setActiveNav(route);

  if (route === "settings") {
    openSettingsModal();
    return;
  }

  const routeViews = {
    dashboard: "home",
    portfolio: "home",
    tokens: "tokens",
    history: "history",
    trade: "history",
  };
  const targetView = routeViews[route] || "home";
  setPageView(targetView);

  const targets = {
    dashboard: UI.homeView?.querySelector(".dashboard-top") || UI.dashboard,
    portfolio: UI.homeView?.querySelector(".balance-card"),
    tokens: UI.tokensView?.querySelector(".token-card"),
    history: UI.historyView?.querySelector(".history-card"),
    trade: UI.historyView?.querySelector(".quick-actions"),
  };

  const target = targets[route] || UI.dashboard;

  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: route === "dashboard" ? "start" : "center" });
    pulseSurface(target);
  }

  if (route === "trade") {
    setActionMode("send");
    UI.amountInput?.focus({ preventScroll: true });
  }

  if (route === "tokens") {
    animateStaggeredRows(UI.tokenTable?.querySelectorAll(".dynamic-token-row") ?? [], 18);
  }

  if (route === "history") {
    animateStaggeredRows(UI.historyList?.querySelectorAll(".dynamic-history-item") ?? [], -18);
  }
}

function setActiveNav(route) {
  UI.navItems.forEach((item) => {
    item.classList.toggle("active", item.dataset.route === route);
  });
}

function pulseSurface(target) {
  if (!window.gsap || !target) {
    return;
  }

  gsap.fromTo(
    target,
    {
      borderColor: "#ffffff",
      y: -2,
    },
    {
      borderColor: "#222222",
      y: 0,
      duration: 0.55,
      ease: "power2.out",
    }
  );
}

function getMonadChainConfig() {
  return getChainConfig(APP_CONFIG.monadMainnetChainId);
}

function isOnMonadMainnet(chainId = connectedChainId) {
  return Number(chainId) === APP_CONFIG.monadMainnetChainId;
}

async function ensureMonadMainnet() {
  const chainConfig = getMonadChainConfig();

  try {
    await walletProvider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: chainConfig.chainHex }],
    });
  } catch (error) {
    if (error?.code !== 4902) {
      throw error;
    }

    await walletProvider.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: chainConfig.chainHex,
          chainName: chainConfig.name,
          nativeCurrency: {
            name: "Monad",
            symbol: chainConfig.symbol,
            decimals: chainConfig.decimals,
          },
          rpcUrls: chainConfig.rpcUrls,
          blockExplorerUrls: chainConfig.blockExplorerUrls,
        },
      ],
    });
  }

  provider = new ethers.BrowserProvider(walletProvider, "any");
}

function setActionMode(mode) {
  currentActionMode = ["send", "trade", "bridge"].includes(mode) ? mode : "send";

  UI.actionTabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.mode === currentActionMode);
  });

  if (!UI.sendSubmitButton || !UI.amountInput || !UI.assetInput || !UI.recipientInput) {
    return;
  }

  const symbol = currentChainConfig?.symbol || DEMO_PORTFOLIO.nativeSymbol;

  if (currentActionMode === "send") {
    setFormLabels("Amount", "Asset", "Recipient");
    UI.amountInput.placeholder = "0.0500";
    UI.assetInput.value = symbol;
    UI.assetInput.readOnly = true;
    UI.assetInput.disabled = false;
    UI.recipientInput.disabled = false;
    UI.recipientInput.placeholder = "0x... recipient wallet";
    UI.sendSubmitButton.textContent = "Send Native Token";
    if (UI.formRateValue) {
      UI.formRateValue.textContent = currentPortfolio?.nativePriceUsd
        ? `1 ${symbol} = ${formatCurrency(currentPortfolio.nativePriceUsd)}`
        : `1 ${symbol} = market price`;
    }
    if (UI.formFeeValue) {
      UI.formFeeValue.textContent = "Network estimated at signing";
    }
    return;
  }

  if (currentActionMode === "trade") {
    setFormLabels("You pay", "From", "Receive");
    UI.amountInput.placeholder = `Amount of ${symbol}`;
    UI.assetInput.value = symbol;
    UI.assetInput.readOnly = true;
    UI.assetInput.disabled = false;
    UI.recipientInput.disabled = false;
    UI.recipientInput.value = UI.recipientInput.value || TRADE_CONFIG.defaultOutputSymbol;
    UI.recipientInput.placeholder = "USDC";
    UI.sendSubmitButton.textContent = "Swap Inside simple.";
    updateTradeQuotePreview();
    return;
  }

  setFormLabels("Amount", "From", "To chain");
  UI.amountInput.placeholder = `Amount of ${symbol}`;
  UI.assetInput.value = symbol;
  UI.assetInput.readOnly = true;
  UI.assetInput.disabled = false;
  UI.recipientInput.disabled = false;
  UI.recipientInput.value = UI.recipientInput.value || BRIDGE_CONFIG.defaultDestination;
  UI.recipientInput.placeholder = "BASE, ETH, or ARB";
  UI.sendSubmitButton.textContent = "Bridge Inside simple.";
  updateBridgeQuotePreview();
}

async function restoreAuthorizedSession() {
  if (getStoredSessionMode() === "disconnected") {
    updateConnectionStatus("Ready to connect wallet.");
    return;
  }

  if (!walletProvider || !window.ethers) {
    updateConnectionStatus("Select a wallet to connect.");
    return;
  }

  try {
    provider = new ethers.BrowserProvider(walletProvider, "any");
    const accounts = await provider.send("eth_accounts", []);

    if (!accounts.length) {
      updateConnectionStatus("Ready to connect wallet.");
      return;
    }

    const network = await provider.getNetwork();

    if (!isOnMonadMainnet(Number(network.chainId))) {
      connectedAccount = accounts[0];
      hydratePendingWalletUI(accounts[0]);
      updateConnectionStatus("Wallet detected. Switch to Monad Mainnet to continue.");
      return;
    }

    await bootstrapWalletSession(accounts[0], false);
  } catch (error) {
    console.error("Failed to restore wallet session:", error);
    updateConnectionStatus("Wallet available, but session restore failed.");
  }
}

async function connectWallet() {
  walletProvider = pickInjectedProvider(selectedWalletId);
  const walletOption = getWalletOption(selectedWalletId);

  if (!walletProvider || !window.ethers) {
    const label = walletOption?.label || "wallet";
    const message = selectedWalletId === "walletconnect"
      ? "WalletConnect requires a project ID integration. Pick an injected wallet for now."
      : `${label} was not detected. Install it or pick another wallet.`;
    showToast(message, "error", 3600);
    updateConnectionStatus(selectedWalletId === "walletconnect" ? "WalletConnect integration not configured." : `${label} not detected.`);
    return;
  }

  try {
    provider = new ethers.BrowserProvider(walletProvider, "any");
    updateConnectionStatus(`Requesting ${walletOption.label} authorization...`);

    const accounts = await provider.send("eth_requestAccounts", []);

    if (!accounts.length) {
      throw new Error("No wallet account returned.");
    }

    await ensureMonadMainnet();
    await bootstrapWalletSession(accounts[0], true);
    showToast("Wallet connected on Monad Mainnet.", "success");
  } catch (error) {
    console.error("Wallet connection failed:", error);
    const rejected = error?.code === 4001 || error?.code === "ACTION_REJECTED";
    updateConnectionStatus(rejected ? "Monad connection cancelled." : "Monad wallet connection failed.");
    showToast(rejected ? "Monad connection request was rejected." : "Failed to connect on Monad Mainnet.", "error");
  }
}

async function bootstrapWalletSession(account, animateTransition) {
  signer = await provider.getSigner();
  connectedAccount = account;
  const network = await provider.getNetwork();
  connectedChainId = Number(network.chainId);
  currentChainConfig = getChainConfig(connectedChainId);
  isDemoMode = false;
  demoPortfolioBaseTotal = 0;
  storeSessionMode("live");

  hydrateWalletUI();

  if (!dashboardVisible) {
    await transitionToDashboard(animateTransition).catch((error) => {
      console.warn("Dashboard transition failed, showing dashboard immediately:", error);
      showDashboardImmediately();
    });
  }

  await loadDashboardData(true);
}

function getChainConfig(chainId) {
  return (
    APP_CONFIG.supportedChains[chainId] || {
      name: `Chain ${chainId}`,
      shortName: `Chain ${chainId}`,
      symbol: "MON",
      decimals: 18,
      nativeCoinId: null,
      coingeckoPlatform: null,
      alchemyNetwork: null,
      explorerChainId: String(chainId),
      explorerType: "unknown",
    }
  );
}

function createDemoPortfolioForChain(chainConfig) {
  const baseNativePrice = chainConfig.nativeCoinId ? DEMO_PORTFOLIO.nativePriceUsd : 0;
  const nativeBalance = chainConfig.symbol === "MON" ? 1842.64 : DEMO_PORTFOLIO.nativeBalance;
  const nativeUsdValue = nativeBalance * baseNativePrice;
  const tokenValue = DEMO_PORTFOLIO.tokens.reduce((sum, token) => sum + token.usdValue, 0);

  return {
    ...DEMO_PORTFOLIO,
    nativeBalance,
    nativePriceUsd: baseNativePrice,
    nativeSymbol: chainConfig.symbol,
    totalBalanceUsd: nativeUsdValue + tokenValue,
  };
}

function hydrateDemoUI() {
  const demoLabel = "0xDEMO...MODE";

  UI.walletAddressTargets.forEach((node) => {
    node.textContent = demoLabel;
  });

  if (UI.connectButton) {
    UI.connectButton.textContent = "Preview Mode Active";
  }

  if (UI.assetInput) {
    UI.assetInput.value = currentChainConfig.symbol;
  }

  if (UI.networkBadge) {
    UI.networkBadge.textContent = "Monad Demo";
  }

  updateConnectionStatus(`Demo mode on ${currentChainConfig.shortName}.`);
}

function hydratePendingWalletUI(account) {
  const shortAddress = shortenAddress(account);

  UI.walletAddressTargets.forEach((node) => {
    node.textContent = shortAddress;
  });

  if (UI.connectButton) {
    UI.connectButton.textContent = "Switch To Monad";
  }

  if (UI.networkBadge) {
    UI.networkBadge.textContent = "Switch To Monad";
  }
}

function hydrateWalletUI() {
  const shortAddress = shortenAddress(connectedAccount);

  UI.walletAddressTargets.forEach((node) => {
    node.textContent = shortAddress;
  });

  if (UI.connectButton) {
    UI.connectButton.textContent = "Wallet Connected";
  }

  if (UI.assetInput) {
    UI.assetInput.value = currentChainConfig.symbol;
  }

  if (UI.networkBadge) {
    UI.networkBadge.textContent = currentChainConfig.shortName;
  }

  updateConnectionStatus(`Connected as ${shortAddress}`);
}

async function enableDemoMode() {
  isDemoMode = true;
  connectedAccount = "0xDEMO...MODE";
  connectedChainId = APP_CONFIG.monadMainnetChainId;
  currentChainConfig = getChainConfig(connectedChainId);
  signer = null;
  provider = null;
  storeSessionMode("demo");
  hydrateDemoUI();

  if (!dashboardVisible) {
    await transitionToDashboard(true).catch((error) => {
      console.warn("Demo dashboard transition failed, showing dashboard immediately:", error);
      showDashboardImmediately();
    });
  }

  currentPortfolio = createDemoPortfolioForChain(currentChainConfig);
  demoPortfolioBaseTotal = currentPortfolio.totalBalanceUsd;
  renderPortfolioData(currentPortfolio, true);
  showToast("Demo portfolio loaded.", "info");
}

async function transitionToDashboard(animate) {
  dashboardVisible = true;

  if (!window.gsap || !animate) {
    showDashboardImmediately();
    return;
  }

  const dashboardTargets = getDashboardAnimationTargets();
  const timeline = gsap.timeline({
    defaults: {
      ease: "power3.out",
    },
  });

  if (UI.loginScreen) {
    timeline.to(UI.loginScreen, {
      opacity: 0,
      scale: 0.96,
      y: -40,
      filter: "blur(12px)",
      duration: 0.55,
      onComplete: () => {
        UI.loginScreen.style.pointerEvents = "none";
      },
    });
  }

  if (UI.dashboard) {
    timeline.fromTo(
      UI.dashboard,
      {
        opacity: 0,
        y: 42,
        scale: 0.985,
        filter: "blur(10px)",
        pointerEvents: "none",
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        pointerEvents: "auto",
        duration: 0.52,
      },
      "-=0.15"
    );
  }

  if (dashboardTargets.length) {
    timeline.fromTo(
      dashboardTargets,
      {
        opacity: 0,
        y: 24,
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.08,
      },
      "-=0.15"
    );
  }

  try {
    await timeline;
  } finally {
    showDashboardImmediately();
  }
}

function showDashboardImmediately() {
  setShellMode("dashboard");
  const dashboardTargets = getDashboardAnimationTargets();

  if (UI.loginScreen) {
    UI.loginScreen.style.opacity = "0";
    UI.loginScreen.style.pointerEvents = "none";
    UI.loginScreen.style.visibility = "hidden";
  }

  if (UI.dashboard) {
    UI.dashboard.style.opacity = "1";
    UI.dashboard.style.pointerEvents = "auto";
    UI.dashboard.style.transform = "none";
    UI.dashboard.style.filter = "none";
    UI.dashboard.style.visibility = "visible";
  }

  dashboardTargets.forEach((target) => {
    target.style.opacity = "1";
    target.style.transform = "none";
    target.style.filter = "none";
    target.style.visibility = "visible";
  });
}

async function transitionToLogin(animate) {
  dashboardVisible = false;

  if (!window.gsap || !animate) {
    showLoginImmediately();
    return;
  }

  const dashboardTargets = getDashboardAnimationTargets();
  const timeline = gsap.timeline({
    defaults: {
      ease: "power3.out",
    },
  });

  if (dashboardTargets.length) {
    timeline.to(dashboardTargets, {
      opacity: 0,
      y: 18,
      duration: 0.22,
      stagger: 0.03,
    });
  }

  if (UI.dashboard) {
    timeline.to(
      UI.dashboard,
      {
        opacity: 0,
        y: 28,
        scale: 0.985,
        filter: "blur(8px)",
        pointerEvents: "none",
        duration: 0.3,
      },
      0
    );
  }

  if (UI.loginScreen) {
    timeline.fromTo(
      UI.loginScreen,
      {
        opacity: 0,
        y: -24,
        scale: 0.98,
        filter: "blur(8px)",
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: "blur(0)",
        pointerEvents: "auto",
        duration: 0.42,
      },
      "-=0.08"
    );
  }

  try {
    await timeline;
  } finally {
    showLoginImmediately();
  }
}

function showLoginImmediately() {
  setShellMode("login");
  const dashboardTargets = getDashboardAnimationTargets();

  if (UI.loginScreen) {
    UI.loginScreen.style.opacity = "1";
    UI.loginScreen.style.pointerEvents = "auto";
    UI.loginScreen.style.transform = "none";
    UI.loginScreen.style.filter = "none";
    UI.loginScreen.style.visibility = "visible";
  }

  if (UI.dashboard) {
    UI.dashboard.style.opacity = "0";
    UI.dashboard.style.pointerEvents = "none";
    UI.dashboard.style.transform = "translateY(70px) scale(0.97) rotateX(-6deg)";
    UI.dashboard.style.filter = "blur(10px)";
    UI.dashboard.style.visibility = "hidden";
  }

  dashboardTargets.forEach((target) => {
    target.style.opacity = "0";
    target.style.transform = "translateY(24px)";
  });
}

function setShellMode(mode) {
  if (!UI.appShell) {
    return;
  }

  const isDashboard = mode === "dashboard";
  UI.appShell.classList.toggle("is-dashboard-mode", isDashboard);
  UI.appShell.classList.toggle("is-login-mode", !isDashboard);
}

function primeAnimationState() {
  if (!window.gsap) {
    return;
  }

  const dashboardTargets = getDashboardAnimationTargets();

  if (dashboardTargets.length) {
    gsap.set(dashboardTargets, {
      opacity: 0,
      y: 24,
    });
  }
}

async function loadDashboardData(animateLists) {
  if (isDemoMode) {
    renderPortfolioData(currentPortfolio || DEMO_PORTFOLIO, animateLists);
    return;
  }

  if (!provider || !connectedAccount || !currentChainConfig) {
    return;
  }

  setDashboardLoadingState(true);

  try {
    const [nativeData, tokenData, transactions] = await Promise.all([
      fetchNativePortfolio().catch((error) => {
        console.warn("Native portfolio fetch failed:", error);
        return {
          balanceFormatted: 0,
          usdValue: 0,
          priceUsd: 0,
        };
      }),
      fetchTokenPortfolio().catch((error) => {
        console.warn("Token portfolio fetch failed:", error);
        return [];
      }),
      fetchRecentTransactions().catch((error) => {
        console.warn("Transaction history fetch failed:", error);
        return [];
      }),
    ]);

    const totalBalanceUsd =
      nativeData.usdValue + tokenData.reduce((sum, token) => sum + token.usdValue, 0);

    const localTransfers = getStoredRecentTransfers();

    currentPortfolio = {
      totalBalanceUsd,
      nativeBalance: nativeData.balanceFormatted,
      nativePriceUsd: nativeData.priceUsd,
      nativeSymbol: currentChainConfig.symbol,
      tokens: tokenData,
      transactions: mergeRecentTransactions(transactions, localTransfers),
    };

    renderPortfolioData(currentPortfolio, animateLists);
  } catch (error) {
    console.error("Dashboard data load failed:", error);
    currentPortfolio = createPortfolioFallback();
    renderPortfolioData(currentPortfolio, animateLists);
    showToast("Wallet connected. Some live market data could not be loaded.", "info", 2600);
  } finally {
    setDashboardLoadingState(false);
  }
}

async function fetchNativePortfolio() {
  const rawBalance = await provider.getBalance(connectedAccount);
  const balanceFormatted = Number(ethers.formatUnits(rawBalance, currentChainConfig.decimals));
  const nativePriceUsd = await fetchNativeUsdPrice(currentChainConfig.nativeCoinId).catch((error) => {
    console.warn("Native USD price fetch failed:", error);
    return 0;
  });
  const resolvedPriceUsd =
    nativePriceUsd || resolveRealtimePriceForSymbol(currentChainConfig.symbol, 0);

  return {
    balanceFormatted,
    usdValue: balanceFormatted * resolvedPriceUsd,
    priceUsd: resolvedPriceUsd,
  };
}

function createPortfolioFallback() {
  return {
    totalBalanceUsd: 0,
    nativeBalance: 0,
    nativePriceUsd: 0,
    nativeSymbol: currentChainConfig?.symbol || "MON",
    tokens: [],
    transactions: [],
  };
}

async function fetchNativeUsdPrice(coinId) {
  if (!coinId) {
    return 0;
  }

  const url = `${APP_CONFIG.coingeckoBaseUrl}/simple/price?ids=${encodeURIComponent(
    coinId
  )}&vs_currencies=usd`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Native price request failed with ${response.status}`);
  }

  const payload = await response.json();
  return Number(payload?.[coinId]?.usd ?? 0);
}

async function fetchTokenPortfolio() {
  const alchemyKey = APP_CONFIG.alchemyApiKeys[connectedChainId];

  if (!alchemyKey || alchemyKey.startsWith("REPLACE_WITH_") || !currentChainConfig.alchemyNetwork) {
    return [];
  }

  const rpcUrl = `https://${currentChainConfig.alchemyNetwork}.g.alchemy.com/v2/${alchemyKey}`;
  const tokenBalancePayload = await postJsonRpc(rpcUrl, "alchemy_getTokenBalances", [
    connectedAccount,
    "DEFAULT_TOKENS",
  ]);
  const rawBalances = tokenBalancePayload?.tokenBalances ?? [];
  const nonZeroBalances = rawBalances.filter(
    (item) => item?.tokenBalance && item.tokenBalance !== "0x0" && item.tokenBalance !== "0"
  );

  if (!nonZeroBalances.length) {
    return [];
  }

  const metadataResults = await Promise.all(
    nonZeroBalances.slice(0, 12).map(async (token) => {
      try {
        const metadata = await postJsonRpc(rpcUrl, "alchemy_getTokenMetadata", [token.contractAddress]);
        return {
          contractAddress: token.contractAddress,
          tokenBalance: token.tokenBalance,
          metadata,
        };
      } catch (_error) {
        return null;
      }
    })
  );

  const enriched = metadataResults
    .filter(Boolean)
    .map((item) => {
      const decimals = Number(item.metadata?.decimals ?? 18);
      const balanceFormatted = Number(ethers.formatUnits(item.tokenBalance, decimals));

      return {
        address: item.contractAddress,
        name: item.metadata?.name ?? "Unknown Token",
        symbol: item.metadata?.symbol ?? "TOKEN",
        decimals,
        balanceFormatted,
        logoUrl: item.metadata?.logo ?? resolveTokenLogoUrl(item.metadata?.symbol ?? "TOKEN"),
      };
    })
    .filter((token) => token.balanceFormatted > 0);

  if (!enriched.length || !currentChainConfig.coingeckoPlatform) {
    return enriched.map((token) => ({
      ...token,
      priceUsd: 0,
      usdValue: 0,
      change24h: 0,
      theme: resolveTokenTheme(token.symbol),
    }));
  }

  const priceMap = await fetchTokenPrices(
    currentChainConfig.coingeckoPlatform,
    enriched.map((token) => token.address)
  );

  return enriched
    .map((token) => {
      const market = priceMap[token.address.toLowerCase()] || {};
      const priceUsd = Number(market.usd ?? 0);
      const change24h = Number(market.usd_24h_change ?? 0);

      return {
        ...token,
        priceUsd,
        usdValue: token.balanceFormatted * priceUsd,
        change24h,
        theme: resolveTokenTheme(token.symbol),
      };
    })
    .sort((left, right) => right.usdValue - left.usdValue)
    .slice(0, 10);
}

async function fetchTokenPrices(platformId, contractAddresses) {
  if (!contractAddresses.length) {
    return {};
  }

  const chunks = chunkArray(contractAddresses, 40);
  const responses = await Promise.all(
    chunks.map(async (chunk) => {
      const url = `${APP_CONFIG.coingeckoBaseUrl}/simple/token_price/${platformId}?contract_addresses=${encodeURIComponent(
        chunk.join(",")
      )}&vs_currencies=usd&include_24hr_change=true`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Token price request failed with ${response.status}`);
      }

      return response.json();
    })
  );

  return responses.reduce((accumulator, payload) => Object.assign(accumulator, payload), {});
}

async function fetchRecentTransactions() {
  const apiKey = APP_CONFIG.explorerApiKey;

  if (currentChainConfig?.explorerType === "custom") {
    return [];
  }

  if (!apiKey || apiKey.startsWith("REPLACE_WITH_")) {
    return [];
  }

  const url =
    `https://api.etherscan.io/v2/api?module=account&action=txlist` +
    `&chainid=${encodeURIComponent(currentChainConfig.explorerChainId)}` +
    `&address=${encodeURIComponent(connectedAccount)}` +
    `&page=1&offset=10&sort=desc&apikey=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Explorer request failed with ${response.status}`);
  }

  const payload = await response.json();

  if (payload.status === "0" && payload.message !== "No transactions found") {
    throw new Error(payload.result || payload.message || "Explorer request failed.");
  }

  const rows = Array.isArray(payload.result) ? payload.result : [];

  return rows.slice(0, 10).map((tx) => normalizeExplorerTransaction(tx));
}

function normalizeExplorerTransaction(transaction) {
  const incoming =
    String(transaction.to ?? "").toLowerCase() === String(connectedAccount ?? "").toLowerCase();
  const valueNative = Number(
    ethers.formatUnits(transaction.value ?? "0", currentChainConfig.decimals)
  );
  const symbol = currentChainConfig.symbol;
  const isSwap = transaction.input && transaction.input !== "0x";

  return {
    hash: transaction.hash,
    explorerUrl: buildTransactionExplorerUrl(transaction.hash),
    title: isSwap ? "Contract Interaction" : incoming ? `Received ${symbol}` : `Sent ${symbol}`,
    subtitle: `${shortenAddress(transaction.from)} -> ${shortenAddress(transaction.to)} | ${formatTransactionDateTime(
      Number(transaction.timeStamp) * 1000
    )}`,
    amountLabel: `${incoming ? "+" : "-"}${formatTokenAmount(valueNative)} ${symbol}`,
    positive: incoming,
    symbol,
    timestampMs: Number(transaction.timeStamp) * 1000,
    typeClass: isSwap ? "swap" : incoming ? "receive" : "send",
  };
}

function renderPortfolioData(portfolio, animateLists) {
  if (isDemoMode) {
    demoPortfolioBaseTotal = portfolio.totalBalanceUsd;
  }

  const visibleTokens = [
    {
      name: currentChainConfig?.name ?? portfolio.nativeSymbol,
      symbol: portfolio.nativeSymbol,
      balanceFormatted: portfolio.nativeBalance,
      priceUsd: portfolio.nativePriceUsd ?? 0,
      usdValue: portfolio.nativeBalance * (portfolio.nativePriceUsd ?? 0),
      change24h: 0,
      theme: resolveTokenTheme(portfolio.nativeSymbol),
    },
    ...portfolio.tokens,
  ];

  animateBalanceCounter(portfolio.totalBalanceUsd);

  if (UI.balanceSubtitle) {
    UI.balanceSubtitle.textContent = `${formatTokenAmount(portfolio.nativeBalance)} ${
      portfolio.nativeSymbol
    } | ${isDemoMode ? "Demo portfolio preview" : "Live wallet portfolio"}`;
  }

  if (UI.formRateValue && portfolio.nativePriceUsd) {
    UI.formRateValue.textContent = `1 ${portfolio.nativeSymbol} = ${formatCurrency(portfolio.nativePriceUsd)}`;
  }

  if (UI.formFeeValue) {
    UI.formFeeValue.textContent = `Network estimated at signing`;
  }

  syncPortfolioChart(portfolio.totalBalanceUsd, true);
  renderMetrics(portfolio, visibleTokens.length);
  renderTokenList(visibleTokens, animateLists);
  renderTransactionHistory(portfolio.transactions, animateLists);
}

async function refreshMarketCharts() {
  if (!UI.marketCards.length) {
    return;
  }

  try {
    const [marketData, candleMap] = await Promise.all([
      fetchLiveMarketData(),
      fetchInitialMarketCandles().catch((error) => {
        console.warn("Initial candle fetch failed:", error);
        return new Map();
      }),
    ]);
    renderMarketCharts(marketData, candleMap);
  } catch (error) {
    console.warn("Live market chart fetch failed:", error);
    renderMarketCharts(getFallbackMarketData(), new Map());
  }
}

async function fetchLiveMarketData() {
  const url =
    `${APP_CONFIG.coingeckoBaseUrl}/coins/markets?vs_currency=usd` +
    `&ids=${encodeURIComponent(APP_CONFIG.trackedMarketIds.join(","))}` +
    `&order=market_cap_desc&per_page=${APP_CONFIG.trackedMarketIds.length}&page=1&sparkline=true&price_change_percentage=24h`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Market request failed with ${response.status}`);
  }

  const markets = await response.json();
  return hydrateTrackedMarkets(markets);
}

async function fetchInitialMarketCandles() {
  const entries = await Promise.all(
    APP_CONFIG.trackedMarketIds.map(async (marketId) => {
      const symbol = APP_CONFIG.marketSymbolsById[marketId];

      if (!symbol) {
        return [marketId, []];
      }

      const url = `${APP_CONFIG.binanceFuturesRestBaseUrl}/klines?symbol=${symbol}&interval=1m&limit=${APP_CONFIG.marketMaxCandles}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Kline request failed for ${symbol} with ${response.status}`);
      }

      const payload = await response.json();
      return [marketId, payload.map(normalizeRestKline)];
    })
  );

  return new Map(entries);
}

function renderMarketCharts(markets, candleMap = new Map()) {
  const marketMap = new Map(markets.map((market) => [market.id, market]));

  UI.marketCards.forEach((card) => {
    const marketId = card.dataset.marketCard;
    const market = marketMap.get(marketId);

    if (!market) {
      return;
    }

    const priceNode = card.querySelector("[data-market-price]");
    const changeNode = card.querySelector("[data-market-change]");
    const candleLayer = card.querySelector("[data-candle-layer]");
    const change = Number(market.price_change_percentage_24h ?? 0);
    const sparkline = market.sparkline_in_7d?.price ?? [];
    const currentPrice = Number(market.current_price ?? 0);
    const candles = candleMap.get(marketId) || buildFallbackCandlesFromSparkline(sparkline);

    seedMarketState(marketId, currentPrice, sparkline, change, candles);

    card.classList.toggle("is-up", change >= 0);
    card.classList.toggle("is-down", change < 0);

    if (priceNode) {
      animateTextNumber(priceNode, currentPrice, formatMarketPrice);
    }

    if (changeNode) {
      changeNode.textContent = formatSignedPercent(change);
    }

    if (candleLayer) {
      renderMarketLineChart(candleLayer, getMarketSeriesPoints(getOrCreateMarketState(marketId)));
    }
  });

  if (window.gsap) {
    gsap.fromTo(
      UI.marketCards,
      { opacity: 0.72, y: 8 },
      { opacity: 1, y: 0, duration: 0.35, stagger: 0.08, ease: "power2.out" }
    );
  }
}

async function hydrateTrackedMarkets(markets) {
  const hydratedMarkets = Array.isArray(markets) ? [...markets] : [];
  const marketIds = new Set(hydratedMarkets.map((market) => market.id));

  if (!marketIds.has("monad")) {
    const monadMarket = await fetchMonadPreferredMarket();
    if (monadMarket) {
      hydratedMarkets.push(monadMarket);
      marketIds.add("monad");
    }
  }

  APP_CONFIG.trackedMarketIds.forEach((marketId) => {
    if (marketIds.has(marketId)) {
      return;
    }

    hydratedMarkets.push(buildMarketFallbackFromState(marketId));
  });

  return hydratedMarkets;
}

function startMarketPriceStream() {
  if (!("WebSocket" in window) || !UI.marketCards.length) {
    return;
  }

  clearMarketReconnect();

  if (marketSocket && [WebSocket.OPEN, WebSocket.CONNECTING].includes(marketSocket.readyState)) {
    return;
  }

  try {
    marketSocket = new WebSocket(APP_CONFIG.binanceFuturesMarketStreamUrl);
  } catch (error) {
    console.warn("Unable to open market stream:", error);
    scheduleMarketReconnect();
    return;
  }

  marketSocket.addEventListener("open", () => {
    markMarketStreamStatus(true);
  });

  marketSocket.addEventListener("message", (event) => {
    try {
      const payload = JSON.parse(event.data);
      const streamData = payload.data;
      const marketId = APP_CONFIG.marketStreamSymbols[streamData?.s];

      if (!marketId) {
        return;
      }

      if (streamData.e === "kline" && streamData.k) {
        renderMarketCandle({
          marketId,
          candle: normalizeStreamKline(streamData.k),
        });
        return;
      }

      if (streamData.e === "24hrTicker") {
        renderMarketTick({
          marketId,
          price: Number(streamData.c),
          change24h: Number(streamData.P),
        });
      }
    } catch (error) {
      console.warn("Market stream message ignored:", error);
    }
  });

  marketSocket.addEventListener("close", () => {
    markMarketStreamStatus(false);
    scheduleMarketReconnect();
  });

  marketSocket.addEventListener("error", () => {
    markMarketStreamStatus(false);
    marketSocket?.close();
  });
}

function startSupplementalMarketPolling() {
  stopSupplementalMarketPolling();
  void pollSupplementalMarketTicks();
  marketPollTimer = window.setInterval(pollSupplementalMarketTicks, APP_CONFIG.marketPollMs);
}

function stopSupplementalMarketPolling() {
  if (marketPollTimer) {
    window.clearInterval(marketPollTimer);
    marketPollTimer = null;
  }
}

async function pollSupplementalMarketTicks() {
  const supplementalMarketIds = APP_CONFIG.trackedMarketIds.filter((marketId) => !isBinanceMarket(marketId));

  if (!supplementalMarketIds.length) {
    return;
  }

  try {
    const markets = await fetchSupplementalMarkets(supplementalMarketIds);
    markets.forEach((market) => {
      renderPolledMarketTick({
        marketId: market.id,
        price: Number(market.current_price),
        change24h: Number(market.price_change_percentage_24h ?? 0),
      });
    });
  } catch (error) {
    console.warn("Supplemental market polling failed:", error);
  }
}

async function fetchSupplementalMarkets(marketIds) {
  const uniqueMarketIds = Array.from(new Set(marketIds));
  const coingeckoIds = uniqueMarketIds.filter((marketId) => marketId !== "monad");
  const requests = [];

  if (coingeckoIds.length) {
    const url =
      `${APP_CONFIG.coingeckoBaseUrl}/coins/markets?vs_currency=usd` +
      `&ids=${encodeURIComponent(coingeckoIds.join(","))}` +
      `&order=market_cap_desc&per_page=${coingeckoIds.length}&page=1&sparkline=false&price_change_percentage=24h`;
    requests.push(
      fetch(url).then(async (response) => {
        if (!response.ok) {
          throw new Error(`Supplemental market poll failed with ${response.status}`);
        }

        return response.json();
      })
    );
  }

  if (uniqueMarketIds.includes("monad")) {
    requests.push(
      fetchMonadPreferredMarket().then((market) => (market ? [market] : []))
    );
  }

  const results = await Promise.all(requests);
  return results.flat();
}

function renderMarketTick({ marketId, price, change24h }) {
  if (!Number.isFinite(price) || price <= 0) {
    return;
  }

  const state = getOrCreateMarketState(marketId);
  const previousPrice = state.currentPrice || price;
  state.currentPrice = price;
  state.change24h = Number.isFinite(change24h) ? change24h : state.change24h;
  state.prices.push(price);

  if (state.prices.length > APP_CONFIG.marketMaxPoints) {
    state.prices.splice(0, state.prices.length - APP_CONFIG.marketMaxPoints);
  }

  const card = getMarketCard(marketId);

  if (!card) {
    return;
  }

  const priceNode = card.querySelector("[data-market-price]");
  const changeNode = card.querySelector("[data-market-change]");
  const candleLayer = card.querySelector("[data-candle-layer]");
  const isUp = price >= previousPrice;

  card.classList.toggle("is-up", state.change24h >= 0);
  card.classList.toggle("is-down", state.change24h < 0);
  card.classList.toggle("is-ticking-up", isUp);
  card.classList.toggle("is-ticking-down", !isUp);

  if (priceNode) {
    animateTextNumber(priceNode, price, formatMarketPrice);
  }

  if (changeNode) {
    changeNode.textContent = formatSignedPercent(state.change24h);
  }

  if (candleLayer) {
    renderMarketLineChart(candleLayer, getMarketSeriesPoints(state));
  }

  if (window.gsap) {
    gsap.fromTo(
      card,
      { borderColor: isUp ? "rgba(183, 255, 191, 0.5)" : "rgba(255, 141, 141, 0.5)" },
      { borderColor: "#222222", duration: 0.42, ease: "power2.out" }
    );
  }

  updateRealtimePortfolioValue();
}

function renderPolledMarketTick({ marketId, price, change24h }) {
  if (!Number.isFinite(price) || price <= 0) {
    return;
  }

  const state = getOrCreateMarketState(marketId);
  const timestamp = Date.now();
  const previousPrice = state.currentPrice || price;
  const candle = buildSyntheticRealtimeCandle(state, price, timestamp);

  state.change24h = Number.isFinite(change24h) ? change24h : state.change24h;
  upsertMarketCandle(state, candle);
  renderMarketTick({ marketId, price, change24h: state.change24h });

  const card = getMarketCard(marketId);
  if (card) {
    card.classList.toggle("is-ticking-up", price >= previousPrice);
    card.classList.toggle("is-ticking-down", price < previousPrice);
  }
}

function renderMarketCandle({ marketId, candle }) {
  if (!candle || !Number.isFinite(candle.close)) {
    return;
  }

  const state = getOrCreateMarketState(marketId);
  const previousPrice = state.currentPrice || candle.open;
  state.currentPrice = candle.close;
  upsertMarketCandle(state, candle);

  const card = getMarketCard(marketId);

  if (!card) {
    return;
  }

  const priceNode = card.querySelector("[data-market-price]");
  const candleLayer = card.querySelector("[data-candle-layer]");
  const isUp = candle.close >= previousPrice;

  card.classList.toggle("is-ticking-up", isUp);
  card.classList.toggle("is-ticking-down", !isUp);

  if (priceNode) {
    animateTextNumber(priceNode, candle.close, formatMarketPrice);
  }

  if (candleLayer) {
    renderMarketLineChart(candleLayer, getMarketSeriesPoints(state));
  }

  updateRealtimePortfolioValue();
}

function seedMarketState(marketId, currentPrice, sparkline, change24h, candles = []) {
  const state = getOrCreateMarketState(marketId);
  const cleanSparkline = sparkline.map(Number).filter(Number.isFinite);

  state.currentPrice = currentPrice;
  state.change24h = Number.isFinite(change24h) ? change24h : 0;
  state.prices = cleanSparkline.length
    ? cleanSparkline.slice(-APP_CONFIG.marketMaxPoints)
    : [currentPrice, currentPrice];
  state.candles = candles.length
    ? candles.slice(-APP_CONFIG.marketMaxCandles)
    : buildFallbackCandlesFromSparkline(state.prices);
}

function getOrCreateMarketState(marketId) {
  if (!marketState.has(marketId)) {
    marketState.set(marketId, {
      currentPrice: 0,
      change24h: 0,
      prices: [],
      candles: [],
    });
  }

  return marketState.get(marketId);
}

function getMarketCard(marketId) {
  return UI.marketCards.find((card) => card.dataset.marketCard === marketId);
}

function scheduleMarketReconnect() {
  clearMarketReconnect();
  marketReconnectTimer = window.setTimeout(startMarketPriceStream, APP_CONFIG.marketReconnectMs);
}

function clearMarketReconnect() {
  if (marketReconnectTimer) {
    window.clearTimeout(marketReconnectTimer);
    marketReconnectTimer = null;
  }
}

function markMarketStreamStatus(isLive) {
  UI.marketCards.forEach((card) => {
    card.classList.toggle("is-streaming", isLive);
  });

  if (UI.refreshMarketsLink) {
    UI.refreshMarketsLink.textContent = isLive ? "Live" : "Reconnect";
  }
}

function getFallbackMarketData() {
  return [
    {
      id: "bitcoin",
      current_price: 65000,
      price_change_percentage_24h: 0,
      sparkline_in_7d: { price: [63000, 64200, 63800, 65100, 64600, 65000, 65000] },
    },
    {
      id: "monad",
      current_price: 0.02,
      price_change_percentage_24h: 0,
      sparkline_in_7d: { price: [0.0172, 0.0178, 0.0176, 0.0184, 0.0181, 0.0189, 0.0187] },
    },
    {
      id: "ethereum",
      current_price: 3500,
      price_change_percentage_24h: 0,
      sparkline_in_7d: { price: [3400, 3460, 3430, 3500, 3480, 3510, 3500] },
    },
    {
      id: "solana",
      current_price: 145,
      price_change_percentage_24h: 0,
      sparkline_in_7d: { price: [138, 141, 139, 144, 142, 146, 145] },
    },
  ];
}

function isBinanceMarket(marketId) {
  return Boolean(APP_CONFIG.marketSymbolsById[marketId]);
}

function buildMarketFallbackFromState(marketId) {
  const state = getOrCreateMarketState(marketId);
  const fallbackMarket = getFallbackMarketData().find((market) => market.id === marketId);

  return {
    id: marketId,
    current_price: state.currentPrice || fallbackMarket?.current_price || 0,
    price_change_percentage_24h: state.change24h || fallbackMarket?.price_change_percentage_24h || 0,
    sparkline_in_7d: {
      price: state.prices.length ? [...state.prices] : [...(fallbackMarket?.sparkline_in_7d?.price || [0])],
    },
  };
}

function getMarketSeriesPoints(state) {
  if (state.prices.length) {
    return state.prices.filter(Number.isFinite).slice(-APP_CONFIG.marketMaxPoints);
  }

  return state.candles
    .map((candle) => Number(candle.close))
    .filter(Number.isFinite)
    .slice(-APP_CONFIG.marketMaxPoints);
}

function renderMarketLineChart(layer, values) {
  const points = values
    .map(Number)
    .filter(Number.isFinite)
    .slice(-APP_CONFIG.marketMaxPoints);

  layer.innerHTML = "";

  if (points.length < 2) {
    return;
  }

  const width = 240;
  const height = 72;
  const paddingX = 3;
  const paddingY = 7;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const usableWidth = width - paddingX * 2;
  const usableHeight = height - paddingY * 2;
  const step = usableWidth / Math.max(1, points.length - 1);
  const coords = points.map((value, index) => {
    const x = paddingX + index * step;
    const y = paddingY + usableHeight - ((value - min) / range) * usableHeight;
    return { x, y };
  });
  const linePath = coords.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(" ");
  const areaPath =
    `${linePath} L ${coords[coords.length - 1].x.toFixed(2)} ${(height - paddingY).toFixed(2)}` +
    ` L ${coords[0].x.toFixed(2)} ${(height - paddingY).toFixed(2)} Z`;
  const area = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");

  area.setAttribute("d", areaPath);
  area.setAttribute("class", "market-area");

  line.setAttribute("d", linePath);
  line.setAttribute("class", "market-line");

  dot.setAttribute("cx", coords[coords.length - 1].x.toFixed(2));
  dot.setAttribute("cy", coords[coords.length - 1].y.toFixed(2));
  dot.setAttribute("r", "2.75");
  dot.setAttribute("class", "market-dot");

  layer.appendChild(area);
  layer.appendChild(line);
  layer.appendChild(dot);

  if (window.gsap) {
    gsap.fromTo(
      Array.from(layer.children),
      { opacity: 0, y: 4 },
      { opacity: 1, y: 0, duration: 0.3, stagger: 0.03, ease: "power2.out" }
    );
  }
}

function normalizeRestKline(row) {
  return {
    time: Number(row[0]),
    open: Number(row[1]),
    high: Number(row[2]),
    low: Number(row[3]),
    close: Number(row[4]),
    closed: true,
  };
}

function normalizeStreamKline(kline) {
  return {
    time: Number(kline.t),
    open: Number(kline.o),
    high: Number(kline.h),
    low: Number(kline.l),
    close: Number(kline.c),
    closed: Boolean(kline.x),
  };
}

function buildSyntheticRealtimeCandle(state, price, timestamp, bucketMs = 60000) {
  const candleTime = Math.floor(timestamp / bucketMs) * bucketMs;
  const previousCandle = state.candles[state.candles.length - 1];

  if (previousCandle && previousCandle.time === candleTime) {
    return {
      ...previousCandle,
      high: Math.max(previousCandle.high, price),
      low: Math.min(previousCandle.low, price),
      close: price,
      closed: false,
    };
  }

  const open = previousCandle?.close ?? price;
  return {
    time: candleTime,
    open,
    high: Math.max(open, price),
    low: Math.min(open, price),
    close: price,
    closed: false,
  };
}

function upsertMarketCandle(state, candle) {
  const existingIndex = state.candles.findIndex((item) => item.time === candle.time);

  if (existingIndex >= 0) {
    state.candles[existingIndex] = candle;
  } else {
    state.candles.push(candle);
  }

  state.candles.sort((left, right) => left.time - right.time);

  if (state.candles.length > APP_CONFIG.marketMaxCandles) {
    state.candles.splice(0, state.candles.length - APP_CONFIG.marketMaxCandles);
  }
}

function buildFallbackCandlesFromSparkline(values) {
  const cleanValues = values.map(Number).filter(Number.isFinite).slice(-APP_CONFIG.marketMaxCandles);

  if (!cleanValues.length) {
    return [];
  }

  return cleanValues.map((close, index) => {
    const open = index === 0 ? close : cleanValues[index - 1];
    const high = Math.max(open, close) * 1.001;
    const low = Math.min(open, close) * 0.999;

    return {
      time: Date.now() - (cleanValues.length - index) * 60000,
      open,
      high,
      low,
      close,
      closed: true,
    };
  });
}

function animateTextNumber(node, targetValue, formatter) {
  if (!window.gsap) {
    node.textContent = formatter(targetValue);
    return;
  }

  const currentValue = Number(node.dataset.value || 0);
  const state = { value: currentValue };
  node.dataset.value = String(targetValue);

  gsap.to(state, {
    value: targetValue,
    duration: 0.55,
    ease: "power2.out",
    onUpdate: () => {
      node.textContent = formatter(state.value);
    },
  });
}

function renderMetrics(portfolio, assetCount) {
  const metrics = [
    {
      label: "Assets",
      value: String(assetCount),
    },
    {
      label: "Network",
      value: currentChainConfig?.shortName ?? portfolio.nativeSymbol,
    },
    {
      label: "Recent Tx",
      value: String(portfolio.transactions.length),
    },
  ];

  metrics.forEach((item, index) => {
    if (UI.metricLabels[index]) {
      UI.metricLabels[index].textContent = item.label;
    }

    if (UI.metricValues[index]) {
      UI.metricValues[index].textContent = item.value;
    }
  });
}

function renderTokenList(tokens, animateRows) {
  if (!UI.tokenTable) {
    return;
  }

  const headerMarkup = `
    <div class="table-row table-head">
      <span>Asset</span>
      <span>Price</span>
      <span>Holdings</span>
      <span>Change</span>
    </div>
  `;

  if (!tokens.length) {
    const emptyTokenMessage =
      currentChainConfig?.alchemyNetwork
        ? "Add a Monad-compatible token indexer key to load ERC-20 holdings."
        : `Live token indexing is not configured for ${currentChainConfig?.shortName || "this network"}.`;
    UI.tokenTable.innerHTML = `${headerMarkup}
      <div class="table-row dynamic-token-row">
        <div class="asset-cell">
          ${renderTokenIconMarkup({ symbol: currentChainConfig?.symbol || "MON", name: "No token data" })}
          <div>
            <strong>No token data</strong>
            <small>${escapeHtml(emptyTokenMessage)}</small>
          </div>
        </div>
        <span>$0.00</span>
        <span>0.00</span>
        <span class="down">--</span>
      </div>`;
    return;
  }

  UI.tokenTable.innerHTML =
    headerMarkup +
    tokens
      .map((token) => {
        const changeClass = token.change24h >= 0 ? "up" : "down";

        return `
          <div class="table-row dynamic-token-row">
            <div class="asset-cell">
              ${renderTokenIconMarkup(token)}
              <div>
                <strong>${escapeHtml(token.name)}</strong>
                <small>${escapeHtml(token.symbol)}</small>
              </div>
            </div>
            <span>${formatCurrency(token.priceUsd)}</span>
            <span>${formatTokenAmount(token.balanceFormatted)} ${escapeHtml(token.symbol)}</span>
            <span class="${changeClass}">${formatSignedPercent(token.change24h)}</span>
          </div>
        `;
      })
      .join("");

  if (animateRows) {
    animateStaggeredRows(UI.tokenTable.querySelectorAll(".dynamic-token-row"), 24);
  }
}

function renderTransactionHistory(transactions, animateRows) {
  if (!UI.historyList) {
    return;
  }

  if (!transactions.length) {
    const emptyHistoryMessage =
      currentChainConfig?.explorerType === "custom"
        ? `${currentChainConfig.shortName} uses a custom explorer, so live history export is not wired yet.`
        : "Add a Monad-compatible explorer or indexer API to load live transactions.";
    UI.historyList.innerHTML = `
      <div class="history-item dynamic-history-item">
        <div class="history-icon send"></div>
        <div>
          <strong>No recent history</strong>
          <small>${escapeHtml(emptyHistoryMessage)}</small>
        </div>
        <span class="down">--</span>
      </div>
    `;
    return;
  }

  UI.historyList.innerHTML = transactions
      .map((item) => {
      const explorerUrl = item.explorerUrl || buildTransactionExplorerUrl(item.hash);
      const iconSymbol = resolveHistoryIconSymbol(item);
      const explorerMarkup = explorerUrl
        ? `<a class="history-link" href="${escapeHtml(explorerUrl)}" target="_blank" rel="noopener noreferrer" aria-label="View transaction on Monad explorer">View</a>`
        : "";

      return `
        <div class="history-item dynamic-history-item">
          ${renderHistoryIconMarkup({ symbol: iconSymbol, typeClass: item.typeClass })}
          <div>
            <strong>${escapeHtml(item.title)}</strong>
            <small>${escapeHtml(formatHistorySubtitle(item))}</small>
          </div>
          <div class="history-action">
            <span class="${item.positive ? "up" : "down"}">${escapeHtml(item.amountLabel)}</span>
            ${explorerMarkup}
          </div>
        </div>
      `;
    })
    .join("");

  if (animateRows) {
    animateStaggeredRows(UI.historyList.querySelectorAll(".dynamic-history-item"), -24);
  }
}

function animateBalanceCounter(targetValue) {
  if (!UI.totalBalance) {
    return;
  }

  if (!window.gsap) {
    UI.totalBalance.textContent = formatCurrency(targetValue);
    return;
  }

  const counter = { value: Number(UI.totalBalance.dataset.value || 0) };
  UI.totalBalance.dataset.value = String(targetValue);
  gsap.to(counter, {
    value: targetValue,
    duration: 0.75,
    ease: "power3.out",
    onUpdate: () => {
      UI.totalBalance.textContent = formatCurrency(counter.value);
    },
  });
}

function ensurePortfolioChart() {
  if (!window.LightweightCharts || !UI.chartSurface || portfolioChart) {
    return;
  }

  const { createChart, AreaSeries, LineSeries } = window.LightweightCharts;
  const portfolioSeriesType = AreaSeries || LineSeries;

  if (!portfolioSeriesType) {
    return;
  }

  portfolioChart = createChart(UI.chartSurface, {
    autoSize: true,
    layout: {
      background: { type: "solid", color: "#000000" },
      textColor: "#8f8f8f",
      attributionLogo: false,
    },
    grid: {
      vertLines: { color: "rgba(255,255,255,0.06)" },
      horzLines: { color: "rgba(255,255,255,0.06)" },
    },
    crosshair: {
      vertLine: { color: "rgba(255,255,255,0.18)", width: 1, labelBackgroundColor: "#111111" },
      horzLine: { color: "rgba(255,255,255,0.18)", width: 1, labelBackgroundColor: "#111111" },
    },
    rightPriceScale: {
      visible: false,
      borderVisible: false,
    },
    leftPriceScale: {
      visible: false,
      borderVisible: false,
    },
    timeScale: {
      borderVisible: false,
      timeVisible: true,
      secondsVisible: false,
      rightOffset: 0,
      fixLeftEdge: true,
      fixRightEdge: true,
    },
    handleScroll: false,
    handleScale: false,
  });

  const portfolioSeriesOptions = AreaSeries
    ? {
        lineColor: "#ffffff",
        topColor: "rgba(255,255,255,0.18)",
        bottomColor: "rgba(255,255,255,0.02)",
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: true,
        crosshairMarkerRadius: 3,
        crosshairMarkerBorderColor: "#ffffff",
        crosshairMarkerBackgroundColor: "#000000",
      }
    : {
        color: "#ffffff",
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: true,
        crosshairMarkerRadius: 3,
        crosshairMarkerBorderColor: "#ffffff",
        crosshairMarkerBackgroundColor: "#000000",
      };

  portfolioChartSeries = portfolioChart.addSeries(portfolioSeriesType, portfolioSeriesOptions);

  portfolioChartResizeHandler = () => {
    portfolioChart?.timeScale().fitContent();
  };
  window.addEventListener("resize", portfolioChartResizeHandler);
}

function syncPortfolioChart(totalBalanceUsd, seedIfNeeded) {
  ensurePortfolioChart();

  if (!Number.isFinite(totalBalanceUsd) || totalBalanceUsd < 0) {
    return;
  }

  if (!portfolioChartHistory.length && seedIfNeeded) {
    seedPortfolioChartHistory(totalBalanceUsd);
  }

  upsertPortfolioHistoryPoint(totalBalanceUsd);
  renderPortfolioChart();
  updatePortfolioChangeCopy();
}

function seedPortfolioChartHistory(totalBalanceUsd) {
  portfolioChartHistory.length = 0;
  const baseTime = Math.floor(Date.now() / 1000) - (APP_CONFIG.portfolioChartMaxPoints - 1) * 60;

  for (let index = 0; index < APP_CONFIG.portfolioChartMaxPoints; index += 1) {
    portfolioChartHistory.push({
      time: baseTime + index * 60,
      value: Math.max(0, totalBalanceUsd),
    });
  }
}

function upsertPortfolioHistoryPoint(totalBalanceUsd) {
  const bucketTime = Math.floor(Date.now() / 60000) * 60;
  const last = portfolioChartHistory[portfolioChartHistory.length - 1];

  if (last && last.time === bucketTime) {
    last.value = totalBalanceUsd;
  } else {
    portfolioChartHistory.push({
      time: bucketTime,
      value: totalBalanceUsd,
    });
  }

  if (portfolioChartHistory.length > APP_CONFIG.portfolioChartMaxPoints) {
    portfolioChartHistory.splice(0, portfolioChartHistory.length - APP_CONFIG.portfolioChartMaxPoints);
  }
}

function renderPortfolioChart() {
  if (!portfolioChartSeries || !portfolioChartHistory.length) {
    return;
  }

  portfolioChartSeries.setData(portfolioChartHistory.map((point) => ({
    time: point.time,
    value: point.value,
  })));
  portfolioChart?.timeScale().fitContent();
}

function updateRealtimePortfolioValue() {
  if (!currentPortfolio) {
    return;
  }

  const nextTotal = isDemoMode
    ? computeDemoRealtimePortfolioValue()
    : computeRealtimePortfolioValue(currentPortfolio);
  if (!Number.isFinite(nextTotal) || nextTotal <= 0) {
    return;
  }

  currentPortfolio.totalBalanceUsd = nextTotal;
  currentPortfolio.nativePriceUsd = resolveRealtimePriceForSymbol(
    currentPortfolio.nativeSymbol,
    currentPortfolio.nativePriceUsd
  );

  animateBalanceCounter(nextTotal);
  syncPortfolioChart(nextTotal, false);

  if (UI.formRateValue && currentPortfolio.nativePriceUsd) {
    UI.formRateValue.textContent = `1 ${currentPortfolio.nativeSymbol} = ${formatCurrency(currentPortfolio.nativePriceUsd)}`;
  }
}

function computeRealtimePortfolioValue(portfolio) {
  const nativePrice = resolveRealtimePriceForSymbol(portfolio.nativeSymbol, portfolio.nativePriceUsd ?? 0);
  let total = portfolio.nativeBalance * nativePrice;

  (portfolio.tokens || []).forEach((token) => {
    const livePrice = resolveRealtimePriceForSymbol(token.symbol, token.priceUsd ?? 0);
    total += (token.balanceFormatted || 0) * livePrice;
  });

  return total;
}

function computeDemoRealtimePortfolioValue() {
  const baseTotal = Number(demoPortfolioBaseTotal || currentPortfolio?.totalBalanceUsd || 0);
  const weightedChange = [
    { marketId: "bitcoin", weight: 0.18 },
    { marketId: "monad", weight: 0.12 },
    { marketId: "ethereum", weight: 0.1 },
    { marketId: "solana", weight: 0.07 },
  ].reduce((sum, entry) => {
    const change = getOrCreateMarketState(entry.marketId).change24h || 0;
    return sum + change * entry.weight;
  }, 0);

  return Math.max(0, baseTotal * (1 + weightedChange / 100));
}

function resolveRealtimePriceForSymbol(symbol, fallbackPrice) {
  const marketId = resolveMarketIdFromSymbol(symbol);
  const livePrice = marketId ? getOrCreateMarketState(marketId).currentPrice : 0;

  if (Number.isFinite(livePrice) && livePrice > 0) {
    return livePrice;
  }

  if (isStableSymbol(symbol)) {
    return 1;
  }

  return Number.isFinite(fallbackPrice) ? fallbackPrice : 0;
}

function resolveMarketIdFromSymbol(symbol) {
  const normalized = String(symbol || "").trim().toUpperCase();
  const mapping = {
    ARB: null,
    BTC: "bitcoin",
    ETH: "ethereum",
    MON: "monad",
    SOL: "solana",
    USDC: null,
    WBTC: "bitcoin",
    WETH: "ethereum",
    WMON: "monad",
    WSOL: "solana",
  };

  return Object.prototype.hasOwnProperty.call(mapping, normalized) ? mapping[normalized] : null;
}

function isStableSymbol(symbol) {
  return ["USDC", "USDT", "DAI", "USD"].includes(String(symbol || "").trim().toUpperCase());
}

function updatePortfolioChangeCopy() {
  if (!UI.balanceSubtitle || !portfolioChartHistory.length) {
    return;
  }

  const first = portfolioChartHistory[0]?.value ?? 0;
  const last = portfolioChartHistory[portfolioChartHistory.length - 1]?.value ?? 0;
  const delta = last - first;
  const deltaPct = first > 0 ? (delta / first) * 100 : 0;
  const prefix = delta >= 0 ? "+" : "-";
  const label = `${prefix}${formatCurrency(Math.abs(delta))} | ${prefix}${Math.abs(deltaPct).toFixed(2)}% live`;

  UI.balanceSubtitle.textContent = `${formatTokenAmount(currentPortfolio?.nativeBalance ?? 0)} ${
    currentPortfolio?.nativeSymbol || "MON"
  } | ${isDemoMode ? "Demo portfolio preview" : label}`;
}

function animateStaggeredRows(rows, xOffset) {
  if (!window.gsap || !rows.length) {
    return;
  }

  gsap.from(rows, {
    opacity: 0,
    x: xOffset,
    y: 12,
    duration: 0.5,
    stagger: 0.1,
    ease: "power2.out",
    clearProps: "all",
  });
}

async function handleSendFormSubmit(event) {
  event.preventDefault();

  if (!UI.amountInput || !UI.recipientInput) {
    return;
  }

  const amount = sanitizeAmount(UI.amountInput.value);
  const recipient = UI.recipientInput.value.trim();

  if (currentActionMode === "trade") {
    await executeInAppSwap(amount);
    return;
  }

  if (currentActionMode === "bridge") {
    await executeInAppBridge(amount);
    return;
  }

  if (!recipient || !ethers?.isAddress?.(recipient)) {
    showToast("Enter a valid recipient wallet address.", "error");
    UI.recipientInput.focus();
    return;
  }

  if (connectedAccount && recipient.toLowerCase() === connectedAccount.toLowerCase()) {
    showToast("Recipient cannot be the connected wallet address.", "error");
    UI.recipientInput.focus();
    return;
  }

  if (!amount || Number(amount) <= 0) {
    showToast("Enter a valid transfer amount.", "error");
    UI.amountInput.focus();
    return;
  }

  if (isDemoMode || !signer) {
    showToast("Demo mode cannot send real funds. Connect a wallet first.", "error");
    return;
  }

  await executeNativeTransfer(recipient, amount);
}

async function executeNativeTransfer(recipient, amount) {
  setTransferPendingState(true);
  showToast("Waiting for wallet confirmation...", "info", 1800);

  try {
    if (!provider || !signer || !connectedAccount || !currentChainConfig) {
      throw new Error("Wallet session is not ready.");
    }

    const value = ethers.parseUnits(amount, currentChainConfig.decimals);
    const gasLimit = APP_CONFIG.nativeTransferGasLimit;
    const feeQuote = await resolveNativeTransferFeeQuote(gasLimit);
    const nativeBalance = await provider.getBalance(connectedAccount);
    const totalRequired = value + feeQuote.totalFeeWei;

    if (nativeBalance < totalRequired) {
      const maxSendableWei = nativeBalance > feeQuote.totalFeeWei ? nativeBalance - feeQuote.totalFeeWei : 0n;
      const maxSendable = Number(ethers.formatUnits(maxSendableWei, currentChainConfig.decimals));
      throw new Error(
        maxSendable > 0
          ? `Insufficient ${currentChainConfig.symbol}. Max sendable after fee is ${formatTokenAmount(maxSendable)} ${currentChainConfig.symbol}.`
          : `Insufficient ${currentChainConfig.symbol} to cover network fee.`
      );
    }

    if (UI.formFeeValue) {
      const estimatedFeeNative = Number(
        ethers.formatUnits(feeQuote.totalFeeWei, currentChainConfig.decimals)
      );
      UI.formFeeValue.textContent = `${formatTokenAmount(estimatedFeeNative)} ${currentChainConfig.symbol}`;
    }

    const transactionRequest = {
      to: recipient,
      value,
      gasLimit,
    };

    if (feeQuote.maxFeePerGas) {
      transactionRequest.maxFeePerGas = feeQuote.maxFeePerGas;
      transactionRequest.maxPriorityFeePerGas = feeQuote.maxPriorityFeePerGas;
    } else if (feeQuote.gasPrice) {
      transactionRequest.gasPrice = feeQuote.gasPrice;
    }

    const transaction = await signer.sendTransaction(transactionRequest);

    showToast(`Transaction submitted: ${shortenHash(transaction.hash)}`, "info", 2400);
    updateConnectionStatus("Transaction submitted. Waiting for confirmation...");

    await transaction.wait(APP_CONFIG.defaultConfirmations);

    const confirmedTransfer = buildLocalTransferRecord({
      account: connectedAccount,
      amount,
      hash: transaction.hash,
      recipient,
      symbol: currentChainConfig.symbol,
      timestampMs: Date.now(),
    });
    storeRecentTransfer(confirmedTransfer);

    showToast("Transaction confirmed successfully.", "success");
    updateConnectionStatus(`Connected as ${shortenAddress(connectedAccount)}`);
    UI.sendForm?.reset();

    if (UI.assetInput) {
      UI.assetInput.value = currentChainConfig.symbol;
    }

    await loadDashboardData(true);
  } catch (error) {
    console.error("Native transfer failed:", error);
    const rejected = error?.code === 4001 || error?.code === "ACTION_REJECTED";
    const message = rejected ? "Transfer rejected in wallet." : resolveTransferErrorMessage(error);
    showToast(message, "error", 3200);
  } finally {
    setTransferPendingState(false);
  }
}

async function executeInAppSwap(amount) {
  const outputSymbol = normalizeTradeOutputSymbol(UI.recipientInput?.value);

  if (!amount || Number(amount) <= 0) {
    showToast("Enter the MON amount to trade.", "error");
    UI.amountInput?.focus();
    return;
  }

  if (!outputSymbol) {
    showToast("Enter an output token symbol, like USDC or WMON.", "error");
    UI.recipientInput?.focus();
    return;
  }

  if (!isSupportedTradeOutput(outputSymbol)) {
    showToast(`In-app swaps currently support USDC, WMON, and WETH.`, "error", 2800);
    UI.recipientInput?.focus();
    return;
  }

  if (isDemoMode || !provider || !signer || !connectedAccount) {
    showToast("Connect a live wallet before swapping.", "error");
    return;
  }

  setTransferPendingState(true);
  showToast("Fetching live Monad swap route...", "info", 1800);

  try {
    const quote = await fetchOpenOceanSwapQuote({ amount, outputSymbol });
    const swapData = await fetchOpenOceanSwapTransaction({ amount, outputSymbol });
    const transactionRequest = buildOpenOceanTransactionRequest(swapData);
    const nativeBalance = await provider.getBalance(connectedAccount);
    const requiredNative = transactionRequest.value || 0n;

    if (nativeBalance < requiredNative) {
      throw new Error(`Insufficient MON for this swap amount.`);
    }

    if (UI.formFeeValue) {
      UI.formFeeValue.textContent = `Min ${formatTokenAmount(formatOpenOceanTokenAmount(swapData.minOutAmount || quote.outAmount, outputSymbol))} ${outputSymbol}`;
    }

    showToast("Confirm swap in your wallet...", "info", 1800);
    const transaction = await signer.sendTransaction(transactionRequest);

    showToast(`Swap submitted: ${shortenHash(transaction.hash)}`, "info", 2400);
    updateConnectionStatus("Swap submitted. Waiting for confirmation...");

    await transaction.wait(APP_CONFIG.defaultConfirmations);

    const receivedAmount = formatOpenOceanTokenAmount(swapData.outAmount || quote.outAmount, outputSymbol);
    storeRecentTransfer(buildLocalSwapRecord({
      account: connectedAccount,
      amount,
      hash: transaction.hash,
      inputSymbol: "MON",
      outputAmount: receivedAmount,
      outputSymbol,
      timestampMs: Date.now(),
    }));

    showToast(`Swap confirmed: ${formatTokenAmount(receivedAmount)} ${outputSymbol}`, "success", 3200);
    updateConnectionStatus(`Connected as ${shortenAddress(connectedAccount)}`);
    await loadDashboardData(true);
  } catch (error) {
    console.error("In-app swap failed:", error);
    const rejected = error?.code === 4001 || error?.code === "ACTION_REJECTED";
    showToast(rejected ? "Swap rejected in wallet." : resolveSwapErrorMessage(error), "error", 3600);
  } finally {
    setTransferPendingState(false);
  }
}

async function executeInAppBridge(amount) {
  const destination = normalizeBridgeDestination(UI.recipientInput?.value);

  if (!amount || Number(amount) <= 0) {
    showToast("Enter the MON amount to bridge.", "error");
    UI.amountInput?.focus();
    return;
  }

  if (!destination) {
    showToast("Enter a supported destination: BASE, ETH, or ARB.", "error", 2800);
    UI.recipientInput?.focus();
    return;
  }

  if (isDemoMode || !provider || !signer || !connectedAccount) {
    showToast("Connect a live wallet before bridging.", "error");
    return;
  }

  setTransferPendingState(true);
  showToast("Fetching live bridge route...", "info", 1800);

  try {
    const route = await fetchLifiBridgeRoute({ amount, destination });
    const transactionRequest = buildLifiTransactionRequest(route.transactionRequest);
    const nativeBalance = await provider.getBalance(connectedAccount);
    const requiredNative = transactionRequest.value || 0n;

    if (nativeBalance < requiredNative) {
      throw new Error("Insufficient MON for bridge amount plus source-chain gas.");
    }

    if (UI.formFeeValue) {
      const outputAmount = formatLifiTokenAmount(route.estimate?.toAmount, destination.outputSymbol);
      UI.formFeeValue.textContent = `Est. ${formatTokenAmount(outputAmount)} ${destination.outputSymbol}`;
    }

    showToast("Confirm bridge in your wallet...", "info", 1800);
    const transaction = await signer.sendTransaction(transactionRequest);

    showToast(`Bridge submitted: ${shortenHash(transaction.hash)}`, "info", 2400);
    updateConnectionStatus("Bridge submitted. Waiting for source-chain confirmation...");

    await transaction.wait(APP_CONFIG.defaultConfirmations);

    const outputAmount = formatLifiTokenAmount(route.estimate?.toAmount, destination.outputSymbol);
    storeRecentTransfer(buildLocalBridgeRecord({
      account: connectedAccount,
      amount,
      destination,
      hash: transaction.hash,
      outputAmount,
      timestampMs: Date.now(),
    }));

    showToast(`Bridge confirmed to ${destination.label}.`, "success", 3400);
    updateConnectionStatus(`Connected as ${shortenAddress(connectedAccount)}`);
    await loadDashboardData(true);
  } catch (error) {
    console.error("In-app bridge failed:", error);
    const rejected = error?.code === 4001 || error?.code === "ACTION_REJECTED";
    showToast(rejected ? "Bridge rejected in wallet." : resolveBridgeErrorMessage(error), "error", 3800);
  } finally {
    setTransferPendingState(false);
  }
}

function setTransferPendingState(isPending) {
  const controls = [UI.amountInput, UI.assetInput, UI.recipientInput, UI.sendSubmitButton].filter(Boolean);

  controls.forEach((control) => {
    control.disabled = isPending;
  });

  if (UI.sendSubmitButton) {
    UI.sendSubmitButton.textContent = isPending
      ? currentActionMode === "trade" ? "Swapping..." : currentActionMode === "bridge" ? "Bridging..." : "Processing Transfer..."
      : "Send Native Token";
  }

  if (!isPending) {
    setActionMode(currentActionMode);
  }
}

function updateActionQuotePreview() {
  updateTradeQuotePreview();
  updateBridgeQuotePreview();
}

function setFormLabels(amountLabel, assetLabel, recipientLabel) {
  if (UI.amountLabel) {
    UI.amountLabel.textContent = amountLabel;
  }

  if (UI.assetLabel) {
    UI.assetLabel.textContent = assetLabel;
  }

  if (UI.recipientLabel) {
    UI.recipientLabel.textContent = recipientLabel;
  }
}

function updateTradeQuotePreview() {
  if (currentActionMode !== "trade") {
    return;
  }

  const amount = Number(sanitizeAmount(UI.amountInput?.value));
  const outputSymbol = normalizeTradeOutputSymbol(UI.recipientInput?.value) || TRADE_CONFIG.defaultOutputSymbol;
  const monPrice = resolveRealtimePriceForSymbol("MON", currentPortfolio?.nativePriceUsd || 0);
  const outputPrice = resolveRealtimePriceForSymbol(outputSymbol, isStableSymbol(outputSymbol) ? 1 : 0);
  const canQuote = amount > 0 && monPrice > 0 && outputPrice > 0;
  const estimatedOutput = canQuote ? (amount * monPrice) / outputPrice : 0;

  if (UI.formRateValue) {
    UI.formRateValue.textContent = monPrice > 0
      ? `1 MON = ${formatMarketPrice(monPrice)}`
      : "Live MON route";
  }

  if (UI.formFeeValue) {
    UI.formFeeValue.textContent = canQuote
      ? `Est. ${formatTokenAmount(estimatedOutput)} ${outputSymbol}`
      : "Quoted in-app";
  }
}

function updateBridgeQuotePreview() {
  if (currentActionMode !== "bridge") {
    return;
  }

  const amount = Number(sanitizeAmount(UI.amountInput?.value));
  const destination = normalizeBridgeDestination(UI.recipientInput?.value) || BRIDGE_CONFIG.destinations[BRIDGE_CONFIG.defaultDestination];
  const monPrice = resolveRealtimePriceForSymbol("MON", currentPortfolio?.nativePriceUsd || 0);

  if (UI.formRateValue) {
    UI.formRateValue.textContent = `${destination.label} | receive ${destination.outputSymbol}`;
  }

  if (UI.formFeeValue) {
    UI.formFeeValue.textContent = amount > 0 && monPrice > 0
      ? `Route quoted in-app`
      : "Quoted by LI.FI";
  }
}

function normalizeTradeOutputSymbol(value) {
  const normalized = String(value || "").trim().toUpperCase();
  return normalized.replace(/[^A-Z0-9]/g, "");
}

function isSupportedTradeOutput(symbol) {
  const normalized = normalizeTradeOutputSymbol(symbol);
  return Boolean(normalized && normalized !== "MON" && TRADE_CONFIG.tokens[normalized]);
}

async function fetchOpenOceanSwapQuote({ amount, outputSymbol }) {
  const params = buildOpenOceanTradeParams({ amount, outputSymbol });
  const response = await fetch(`${APP_CONFIG.openOceanBaseUrl}/${TRADE_CONFIG.aggregatorChain}/quote?${params}`);

  if (!response.ok) {
    throw new Error(`Swap quote failed with ${response.status}`);
  }

  const payload = await response.json();

  if (payload.code !== 200 || !payload.data) {
    throw new Error(payload.message || "Swap quote unavailable.");
  }

  return payload.data;
}

async function fetchOpenOceanSwapTransaction({ amount, outputSymbol }) {
  const params = buildOpenOceanTradeParams({ amount, outputSymbol });
  params.set("account", connectedAccount);
  const response = await fetch(`${APP_CONFIG.openOceanBaseUrl}/${TRADE_CONFIG.aggregatorChain}/swap?${params}`);

  if (!response.ok) {
    throw new Error(`Swap transaction failed with ${response.status}`);
  }

  const payload = await response.json();

  if (payload.code !== 200 || !payload.data?.to || !payload.data?.data) {
    throw new Error(payload.message || "Swap transaction unavailable.");
  }

  return payload.data;
}

function buildOpenOceanTradeParams({ amount, outputSymbol }) {
  const outputToken = TRADE_CONFIG.tokens[normalizeTradeOutputSymbol(outputSymbol)];
  const params = new URLSearchParams({
    amount: sanitizeAmount(amount),
    gasPrice: "50",
    inTokenAddress: TRADE_CONFIG.nativeAddress,
    outTokenAddress: outputToken.address,
    slippage: String(TRADE_CONFIG.slippagePercent),
  });

  return params;
}

function buildOpenOceanTransactionRequest(swapData) {
  const gasLimit = BigInt(Math.ceil(Number(swapData.estimatedGas || 500000) * 1.18));
  const request = {
    to: swapData.to,
    data: swapData.data,
    value: BigInt(swapData.value || "0"),
    gasLimit,
  };

  if (swapData.gasPrice) {
    request.gasPrice = BigInt(swapData.gasPrice);
  }

  return request;
}

function formatOpenOceanTokenAmount(rawAmount, symbol) {
  const token = TRADE_CONFIG.tokens[normalizeTradeOutputSymbol(symbol)];

  if (!rawAmount || !token) {
    return 0;
  }

  return Number(ethers.formatUnits(rawAmount, token.decimals));
}

async function fetchLifiBridgeRoute({ amount, destination }) {
  const fromAmount = ethers.parseUnits(sanitizeAmount(amount), 18).toString();
  const params = new URLSearchParams({
    fromAddress: connectedAccount,
    fromAmount,
    fromChain: String(BRIDGE_CONFIG.fromChainId),
    fromToken: BRIDGE_CONFIG.fromToken,
    slippage: String(BRIDGE_CONFIG.slippagePercent),
    toAddress: connectedAccount,
    toChain: String(destination.chainId),
    toToken: destination.toToken,
  });
  const response = await fetch(`${APP_CONFIG.lifiBaseUrl}/quote?${params}`);

  if (!response.ok) {
    throw new Error(`Bridge quote failed with ${response.status}`);
  }

  const payload = await response.json();

  if (!payload.transactionRequest?.to || !payload.transactionRequest?.data) {
    throw new Error(payload.message || "Bridge route unavailable.");
  }

  return payload;
}

function buildLifiTransactionRequest(transactionRequest) {
  const request = {
    to: transactionRequest.to,
    data: transactionRequest.data,
    value: BigInt(transactionRequest.value || "0"),
  };

  if (transactionRequest.gasLimit) {
    request.gasLimit = BigInt(transactionRequest.gasLimit);
  }

  if (transactionRequest.gasPrice) {
    request.gasPrice = BigInt(transactionRequest.gasPrice);
  }

  return request;
}

function normalizeBridgeDestination(value) {
  const normalized = String(value || "").trim().toUpperCase();
  const aliases = {
    ARBITRUM: "ARB",
    BASE: "BASE",
    ETHEREUM: "ETH",
    MAINNET: "ETH",
  };
  const key = aliases[normalized] || normalized;
  return BRIDGE_CONFIG.destinations[key] || null;
}

function formatLifiTokenAmount(rawAmount, symbol) {
  const destination = Object.values(BRIDGE_CONFIG.destinations).find((item) => item.outputSymbol === symbol);
  const decimals = destination?.outputSymbol === "ETH" ? 18 : 18;

  if (!rawAmount) {
    return 0;
  }

  return Number(ethers.formatUnits(rawAmount, decimals));
}

async function resolveNativeTransferFeeQuote(gasLimit) {
  const feeData = await provider.getFeeData();
  const fallbackGasPrice = ethers.parseUnits("50", "gwei");
  const maxFeePerGas = feeData.maxFeePerGas ?? null;
  const maxPriorityFeePerGas = feeData.maxPriorityFeePerGas ?? null;
  const gasPrice = feeData.gasPrice ?? maxFeePerGas ?? fallbackGasPrice;
  const totalFeeWei = gasLimit * gasPrice;

  return {
    feeData,
    gasLimit,
    gasPrice: maxFeePerGas ? null : gasPrice,
    maxFeePerGas: maxFeePerGas ?? null,
    maxPriorityFeePerGas: maxPriorityFeePerGas ?? null,
    totalFeeWei,
  };
}

function buildLocalTransferRecord({ account, amount, hash, recipient, symbol, timestampMs }) {
  return {
    account: String(account || "").toLowerCase(),
    amountLabel: `-${formatTokenAmount(Number(amount))} ${symbol}`,
    explorerUrl: buildTransactionExplorerUrl(hash),
    hash,
    positive: false,
    subtitle: `${shortenAddress(account)} -> ${shortenAddress(recipient)} | ${formatTransactionDateTime(timestampMs)}`,
    timestampMs,
    title: `Sent ${symbol}`,
    symbol,
    typeClass: "send",
  };
}

function buildLocalSwapRecord({ account, amount, hash, inputSymbol, outputAmount, outputSymbol, timestampMs }) {
  return {
    account: String(account || "").toLowerCase(),
    amountLabel: `+${formatTokenAmount(outputAmount)} ${outputSymbol}`,
    explorerUrl: buildTransactionExplorerUrl(hash),
    hash,
    inputSymbol,
    outputSymbol,
    positive: true,
    subtitle: `${formatTokenAmount(Number(amount))} ${inputSymbol} | ${formatTransactionDateTime(timestampMs)}`,
    timestampMs,
    title: `Swap ${inputSymbol} to ${outputSymbol}`,
    typeClass: "swap",
  };
}

function buildLocalBridgeRecord({ account, amount, destination, hash, outputAmount, timestampMs }) {
  return {
    account: String(account || "").toLowerCase(),
    amountLabel: `~${formatTokenAmount(outputAmount)} ${destination.outputSymbol}`,
    explorerUrl: buildTransactionExplorerUrl(hash),
    hash,
    positive: true,
    inputSymbol: "MON",
    outputSymbol: destination.outputSymbol,
    subtitle: `${formatTokenAmount(Number(amount))} MON -> ${destination.label} | ${formatTransactionDateTime(timestampMs)}`,
    timestampMs,
    title: `Bridge MON to ${destination.label}`,
    typeClass: "swap",
  };
}

function mergeRecentTransactions(remoteTransactions, localTransactions) {
  const combined = [...(localTransactions || []), ...(remoteTransactions || [])];
  const seen = new Set();

  return combined
    .filter((item) => {
      const key = item.hash || `${item.title}-${item.subtitle}-${item.amountLabel}`;
      if (!key || seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    })
    .sort((left, right) => Number(right.timestampMs || 0) - Number(left.timestampMs || 0))
    .slice(0, APP_CONFIG.transferHistoryLimit);
}

function storeRecentTransfer(transfer) {
  const existing = getStoredRecentTransfers();
  const merged = mergeRecentTransactions(existing, [transfer]);

  try {
    window.localStorage.setItem(STORAGE_KEYS.recentTransfers, JSON.stringify(merged));
  } catch (_error) {
    // Ignore storage failures in restricted contexts.
  }
}

function getStoredRecentTransfers() {
  if (!connectedAccount) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.recentTransfers);
    const parsed = raw ? JSON.parse(raw) : [];

    return Array.isArray(parsed)
      ? parsed.filter((item) => String(item?.account || "").toLowerCase() === String(connectedAccount).toLowerCase())
      : [];
  } catch (_error) {
    return [];
  }
}

function resolveTransferErrorMessage(error) {
  const rawMessage = String(error?.reason || error?.shortMessage || error?.message || "").toLowerCase();

  if (rawMessage.includes("insufficient")) {
    return `Insufficient ${currentChainConfig?.symbol || "MON"} for amount plus network fee.`;
  }

  if (rawMessage.includes("network changed")) {
    return "Network changed during signing. Reconnect the wallet and try again.";
  }

  if (rawMessage.includes("user denied") || rawMessage.includes("rejected")) {
    return "Transfer rejected in wallet.";
  }

  if (rawMessage.includes("nonce")) {
    return "Wallet nonce is out of sync. Reopen the wallet and try again.";
  }

  if (rawMessage.includes("intrinsic gas too low") || rawMessage.includes("gas")) {
    return "Transfer gas configuration failed. Try again in a few seconds.";
  }

  if (rawMessage.includes("session is not ready")) {
    return "Wallet session is not ready. Reconnect and try again.";
  }

  return "Transfer failed. Please verify the address, keep extra MON for gas, and try again.";
}

function resolveSwapErrorMessage(error) {
  const rawMessage = String(error?.reason || error?.shortMessage || error?.message || "").toLowerCase();

  if (rawMessage.includes("insufficient")) {
    return "Insufficient MON for swap amount plus gas.";
  }

  if (rawMessage.includes("quote") || rawMessage.includes("route")) {
    return "No live route is available for this swap amount right now.";
  }

  if (rawMessage.includes("slippage")) {
    return "Swap price moved beyond slippage. Try a smaller amount.";
  }

  if (rawMessage.includes("network changed")) {
    return "Network changed during swap. Reconnect to Monad and try again.";
  }

  return "In-app swap failed. Check liquidity, amount, and MON gas balance.";
}

function resolveBridgeErrorMessage(error) {
  const rawMessage = String(error?.reason || error?.shortMessage || error?.message || "").toLowerCase();

  if (rawMessage.includes("insufficient")) {
    return "Insufficient MON for bridge amount plus source-chain gas.";
  }

  if (rawMessage.includes("route") || rawMessage.includes("quote")) {
    return "No bridge route is available for this amount or destination.";
  }

  if (rawMessage.includes("network changed")) {
    return "Network changed during bridge. Reconnect to Monad and try again.";
  }

  if (rawMessage.includes("slippage")) {
    return "Bridge route moved beyond slippage. Try again with a smaller amount.";
  }

  return "In-app bridge failed. Check amount, route, and MON gas balance.";
}

function setDashboardLoadingState(isLoading) {
  if (!UI.balanceSubtitle) {
    return;
  }

  if (isLoading) {
    UI.balanceSubtitle.textContent = "Syncing on-chain portfolio...";
  }
}

function setDisconnectedState() {
  setShellMode("login");
  connectedAccount = null;
  connectedChainId = null;
  currentChainConfig = null;
  currentPortfolio = null;
  signer = null;
  provider = null;
  isDemoMode = false;
  demoPortfolioBaseTotal = 0;
  portfolioChartHistory.length = 0;
  portfolioChartSeries?.setData([]);

  if (UI.networkBadge) {
    UI.networkBadge.textContent = "Monad Mainnet";
  }

  if (UI.assetInput) {
    UI.assetInput.value = "MON";
  }

  if (UI.connectButton) {
    const label = getWalletOption(selectedWalletId)?.label || "Wallet";
    UI.connectButton.textContent = `Connect ${label}`;
  }

  UI.walletAddressTargets.forEach((node) => {
    node.textContent = "Not connected";
  });

  updateConnectionStatus("Select a wallet to connect.");
}

async function disconnectWallet() {
  storeSessionMode("disconnected");
  closeAppModal();
  closeDetailChart();
  setDisconnectedState();
  setPageView("home");
  setActiveNav("dashboard");
  setActionMode("send");
  await transitionToLogin(true);
  showToast("Wallet disconnected from this app.", "info", 2200);
}

async function handleAccountsChanged(accounts) {
  if (!accounts.length) {
    storeSessionMode("disconnected");
    setDisconnectedState();
    await transitionToLogin(true);
    showToast("Wallet disconnected.", "info");
    return;
  }

  if (!provider && walletProvider && window.ethers) {
    provider = new ethers.BrowserProvider(walletProvider, "any");
  }

  const network = await provider.getNetwork();

  if (!isOnMonadMainnet(Number(network.chainId))) {
    connectedAccount = accounts[0];
    hydratePendingWalletUI(accounts[0]);
    updateConnectionStatus("Wallet changed. Switch to Monad Mainnet to continue.");
    showToast("This app supports Monad Mainnet only.", "info", 2200);
    return;
  }

  await bootstrapWalletSession(accounts[0], false);
  showToast("Wallet account changed.", "info", 1800);
}

async function handleChainChanged() {
  if (!connectedAccount || !walletProvider || !window.ethers) {
    return;
  }

  provider = new ethers.BrowserProvider(walletProvider, "any");
  const network = await provider.getNetwork();

  if (!isOnMonadMainnet(Number(network.chainId))) {
    hydratePendingWalletUI(connectedAccount);
    currentPortfolio = null;
    updateConnectionStatus("Wallet connected. Switch back to Monad Mainnet.");
    showToast("This app supports Monad Mainnet only.", "info", 2200);
    return;
  }

  await bootstrapWalletSession(connectedAccount, false);
  showToast("Monad Mainnet active. Portfolio refreshed.", "info", 1800);
}

function installToast() {
  if (document.querySelector("#app-toast-styles")) {
    return;
  }

  const style = document.createElement("style");
  style.id = "app-toast-styles";
  style.textContent = `
    .app-toast {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 9999;
      min-width: 260px;
      max-width: 360px;
      padding: 14px 16px;
      border: 1px solid #2a2a2a;
      border-radius: 8px;
      background: rgba(14, 14, 14, 0.96);
      color: #ffffff;
      opacity: 0;
      transform: translateY(12px);
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
      pointer-events: none;
      font-size: 0.94rem;
      line-height: 1.45;
    }

    .app-toast[data-variant="success"] {
      border-color: rgba(183, 255, 191, 0.28);
    }

    .app-toast[data-variant="error"] {
      border-color: rgba(255, 141, 141, 0.28);
    }
  `;

  const toast = document.createElement("div");
  toast.className = "app-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  document.head.appendChild(style);
  document.body.appendChild(toast);
  UI.toast = toast;
}

function installAppModal() {
  if (document.querySelector("#app-modal-styles")) {
    UI.modal = document.querySelector(".app-modal");
    return;
  }

  const style = document.createElement("style");
  style.id = "app-modal-styles";
  style.textContent = `
    .app-modal {
      position: fixed;
      inset: 0;
      z-index: 9998;
      display: grid;
      place-items: center;
      padding: 20px;
      background: rgba(0, 0, 0, 0.58);
      opacity: 0;
      pointer-events: none;
    }

    .app-modal.is-open {
      pointer-events: auto;
    }

    .app-modal-panel {
      width: min(440px, 100%);
      border: 1px solid #2a2a2a;
      border-radius: 8px;
      background: #111111;
      color: #ffffff;
      padding: 20px;
    }

    .app-modal-head,
    .app-modal-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .app-modal-head h3 {
      margin: 0;
      font-size: 1rem;
    }

    .app-modal-close {
      width: 34px;
      height: 34px;
      border: 1px solid #2a2a2a;
      border-radius: 6px;
      color: #ffffff;
    }

    .app-modal-body {
      display: grid;
      gap: 12px;
      margin: 18px 0;
    }

    .app-setting-row {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      padding: 12px 0;
      border-bottom: 1px solid #222222;
      color: #888888;
    }

    .app-setting-row strong {
      color: #ffffff;
      text-align: right;
    }
  `;

  const modal = document.createElement("div");
  modal.className = "app-modal";
  modal.innerHTML = `
    <div class="app-modal-panel" role="dialog" aria-modal="true" aria-labelledby="app-modal-title">
      <div class="app-modal-head">
        <h3 id="app-modal-title">Settings</h3>
        <button class="app-modal-close" type="button" aria-label="Close settings">x</button>
      </div>
      <div class="app-modal-body"></div>
      <div class="app-modal-actions">
        <button class="ghost-btn" type="button" data-modal-action="refresh">Refresh</button>
        <button class="ghost-btn" type="button" data-modal-action="disconnect">Disconnect</button>
        <button class="primary-btn" type="button" data-modal-action="copy">Copy Address</button>
      </div>
    </div>
  `;

  document.head.appendChild(style);
  document.body.appendChild(modal);

  UI.modal = modal;
  UI.modalBody = modal.querySelector(".app-modal-body");
  UI.modalClose = modal.querySelector(".app-modal-close");
  UI.modalClose?.addEventListener("click", closeAppModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeAppModal();
    }
  });
  modal.querySelector('[data-modal-action="refresh"]')?.addEventListener("click", async () => {
    closeAppModal();
    await loadDashboardData(true);
    showToast("Dashboard refreshed.", "success", 1800);
  });
  modal.querySelector('[data-modal-action="disconnect"]')?.addEventListener("click", disconnectWallet);
  modal.querySelector('[data-modal-action="copy"]')?.addEventListener("click", copyConnectedAddress);
}

function installDetailChartModal() {
  if (document.querySelector("#detail-chart-styles")) {
    UI.detailModal = document.querySelector(".detail-chart-modal");
    return;
  }

  const style = document.createElement("style");
  style.id = "detail-chart-styles";
  style.textContent = `
    .detail-chart-modal {
      position: fixed;
      inset: 0;
      z-index: 10000;
      display: grid;
      place-items: center;
      padding: 20px;
      background: rgba(0, 0, 0, 0.72);
      opacity: 0;
      pointer-events: none;
    }

    .detail-chart-modal.is-open {
      pointer-events: auto;
    }

    .detail-chart-panel {
      width: min(1120px, 100%);
      height: min(86vh, 820px);
      display: grid;
      grid-template-rows: auto auto auto 1fr auto;
      gap: 16px;
      padding: 18px;
      border: 1px solid #2a2a2a;
      border-radius: 10px;
      background: #0d0d0d;
      color: #ffffff;
      overflow: hidden;
    }

    .detail-chart-head,
    .detail-chart-toolbar,
    .detail-chart-stats,
    .detail-chart-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    .detail-chart-head h3,
    .detail-chart-head p {
      margin: 0;
    }

    .detail-chart-head h3 {
      font-size: 1.08rem;
      font-weight: 600;
    }

    .detail-chart-head p,
    .detail-chart-footer,
    .detail-chart-empty {
      color: #888888;
      font-size: 0.92rem;
    }

    .detail-chart-close {
      width: 36px;
      height: 36px;
      border: 1px solid #2a2a2a;
      border-radius: 6px;
      color: #ffffff;
    }

    .detail-chart-timeframes,
    .detail-chart-tools {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .detail-chart-timeframes button,
    .detail-chart-tools button {
      min-width: 50px;
      padding: 10px 12px;
      border: 1px solid #2a2a2a;
      border-radius: 6px;
      background: #111111;
      color: #ffffff;
      transition: background 180ms ease, color 180ms ease, border-color 180ms ease;
    }

    .detail-chart-timeframes button.active,
    .detail-chart-tools button.active {
      background: #ffffff;
      color: #000000;
      border-color: #ffffff;
    }

    .detail-chart-stats {
      padding: 12px 14px;
      border: 1px solid #222222;
      border-radius: 8px;
      background: #111111;
      color: #888888;
      font-size: 0.9rem;
    }

    .detail-chart-stats strong {
      color: #ffffff;
      font-weight: 600;
    }

    .detail-chart-canvas {
      position: relative;
      min-height: 0;
      border: 1px solid #222222;
      border-radius: 8px;
      background: #0b0b0b;
      overflow: hidden;
    }

    .detail-chart-surface {
      position: absolute;
      inset: 0;
    }

    .detail-chart-empty {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      text-align: center;
      padding: 20px;
    }

    .detail-chart-footer a {
      color: #ffffff;
      text-decoration: none;
      border-bottom: 1px solid #444444;
    }
  `;

  const modal = document.createElement("div");
  modal.className = "detail-chart-modal";
  modal.innerHTML = `
    <div class="detail-chart-panel" role="dialog" aria-modal="true" aria-labelledby="detail-chart-title">
      <div class="detail-chart-head">
        <div>
          <h3 id="detail-chart-title">Live Market Chart</h3>
          <p id="detail-chart-subtitle">Real-time candlestick view</p>
        </div>
        <button class="detail-chart-close" type="button" aria-label="Close chart">x</button>
      </div>
      <div class="detail-chart-toolbar">
        <div class="detail-chart-timeframes"></div>
        <div class="detail-chart-tools">
          <button type="button" data-detail-tool="ema" class="active">EMA</button>
          <button type="button" data-detail-tool="levels" class="active">Levels</button>
          <button type="button" data-detail-tool="fit">Fit</button>
        </div>
      </div>
      <div class="detail-chart-stats">
        <span>O <strong data-stat="open">--</strong></span>
        <span>H <strong data-stat="high">--</strong></span>
        <span>L <strong data-stat="low">--</strong></span>
        <span>C <strong data-stat="close">--</strong></span>
        <span>Change <strong data-stat="change">--</strong></span>
      </div>
      <div class="detail-chart-canvas">
        <div class="detail-chart-surface"></div>
        <div class="detail-chart-empty">Select a supported market to view its live chart.</div>
      </div>
      <div class="detail-chart-footer">
        <span id="detail-chart-feed-label">Data: Live chart source</span>
        <a href="https://www.tradingview.com" target="_blank" rel="noopener noreferrer">Charts by TradingView Lightweight Charts</a>
      </div>
    </div>
  `;

  document.head.appendChild(style);
  document.body.appendChild(modal);

  UI.detailModal = modal;
  UI.detailModalPanel = modal.querySelector(".detail-chart-panel");
  UI.detailModalSurface = modal.querySelector(".detail-chart-surface");
  UI.detailModalEmpty = modal.querySelector(".detail-chart-empty");
  UI.detailModalTitle = modal.querySelector("#detail-chart-title");
  UI.detailModalSubtitle = modal.querySelector("#detail-chart-subtitle");
  UI.detailModalStats = modal.querySelector(".detail-chart-stats");
  UI.detailModalFeedLabel = modal.querySelector("#detail-chart-feed-label");
  UI.detailTimeframeBar = modal.querySelector(".detail-chart-timeframes");
  UI.detailToolBar = modal.querySelector(".detail-chart-tools");
  UI.detailModalClose = modal.querySelector(".detail-chart-close");
  UI.detailStatNodes = {
    open: modal.querySelector('[data-stat="open"]'),
    high: modal.querySelector('[data-stat="high"]'),
    low: modal.querySelector('[data-stat="low"]'),
    close: modal.querySelector('[data-stat="close"]'),
    change: modal.querySelector('[data-stat="change"]'),
  };

  UI.detailModalClose?.addEventListener("click", closeDetailChart);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeDetailChart();
    }
  });

  APP_CONFIG.detailTimeframes.forEach((timeframe) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = timeframe.label;
    button.dataset.interval = timeframe.interval;
    button.classList.toggle("active", timeframe.interval === detailChartState.interval);
    button.addEventListener("click", () => switchDetailTimeframe(timeframe.interval));
    UI.detailTimeframeBar?.appendChild(button);
  });

  UI.detailToolBar?.querySelector('[data-detail-tool="ema"]')?.addEventListener("click", toggleDetailEMA);
  UI.detailToolBar?.querySelector('[data-detail-tool="levels"]')?.addEventListener("click", toggleDetailLevels);
  UI.detailToolBar?.querySelector('[data-detail-tool="fit"]')?.addEventListener("click", () => {
    detailChart?.timeScale().fitContent();
  });
}

function openSettingsModal() {
  if (!UI.modal || !UI.modalBody) {
    return;
  }

  const alchemyKey = APP_CONFIG.alchemyApiKeys[connectedChainId];
  const apiStatus = !currentChainConfig?.alchemyNetwork
    ? "Custom network fallback"
    : !alchemyKey || alchemyKey.startsWith("REPLACE_WITH_")
      ? "Demo token data"
      : "Live token API";
  const explorerStatus = currentChainConfig?.explorerType === "custom"
    ? "Custom explorer fallback"
    : APP_CONFIG.explorerApiKey.startsWith("REPLACE_WITH_")
      ? "Demo history"
      : "Live history API";

  UI.modalBody.innerHTML = `
    <div class="app-setting-row"><span>Wallet</span><strong>${escapeHtml(
      connectedAccount ? shortenAddress(connectedAccount) : "Not connected"
    )}</strong></div>
    <div class="app-setting-row"><span>Network</span><strong>${escapeHtml(
      currentChainConfig?.shortName || "Not selected"
    )}</strong></div>
    <div class="app-setting-row"><span>Mode</span><strong>${isDemoMode ? "Demo" : "Live"}</strong></div>
    <div class="app-setting-row"><span>Tokens</span><strong>${apiStatus}</strong></div>
    <div class="app-setting-row"><span>History</span><strong>${explorerStatus}</strong></div>
  `;

  const disconnectButton = UI.modal?.querySelector('[data-modal-action="disconnect"]');
  if (disconnectButton) {
    disconnectButton.textContent = isDemoMode ? "Exit Demo" : "Disconnect";
    disconnectButton.disabled = !connectedAccount && !isDemoMode;
  }

  UI.modal.classList.add("is-open");

  if (!window.gsap) {
    UI.modal.style.opacity = "1";
    return;
  }

  gsap.to(UI.modal, {
    opacity: 1,
    duration: 0.18,
    ease: "power2.out",
  });
  gsap.fromTo(
    UI.modal.querySelector(".app-modal-panel"),
    { y: 12, scale: 0.98 },
    { y: 0, scale: 1, duration: 0.24, ease: "power2.out" }
  );
}

function closeAppModal() {
  if (!UI.modal) {
    return;
  }

  if (!window.gsap) {
    UI.modal.style.opacity = "0";
    UI.modal.classList.remove("is-open");
    return;
  }

  gsap.to(UI.modal, {
    opacity: 0,
    duration: 0.16,
    ease: "power2.in",
    onComplete: () => UI.modal.classList.remove("is-open"),
  });
}

async function openDetailChart(marketId) {
  if (!UI.detailModal) {
    return;
  }

  stopDetailChartStream();
  detailChartState.marketId = marketId;
  detailChartState.symbol = APP_CONFIG.marketSymbolsById[marketId] || null;

  UI.detailModal.classList.add("is-open");

  if (!window.gsap) {
    UI.detailModal.style.opacity = "1";
  } else {
    gsap.to(UI.detailModal, {
      opacity: 1,
      duration: 0.18,
      ease: "power2.out",
    });
    gsap.fromTo(
      UI.detailModalPanel,
      { y: 12, scale: 0.985 },
      { y: 0, scale: 1, duration: 0.24, ease: "power2.out" }
    );
  }

  updateDetailTimeframeButtons();

  if (!supportsDetailChart(marketId)) {
    renderUnsupportedDetailChart(marketId);
    return;
  }

  if (!window.LightweightCharts) {
    renderUnsupportedDetailChart(marketId, "Chart library did not load in this browser session.");
    return;
  }

  ensureDetailChartInstance();
  await loadDetailChartData(detailChartState.interval, true);
}

function closeDetailChart() {
  stopDetailChartStream();

  if (!UI.detailModal) {
    return;
  }

  if (!window.gsap) {
    UI.detailModal.style.opacity = "0";
    UI.detailModal.classList.remove("is-open");
    return;
  }

  gsap.to(UI.detailModal, {
    opacity: 0,
    duration: 0.16,
    ease: "power2.in",
    onComplete: () => UI.detailModal.classList.remove("is-open"),
  });
}

function ensureDetailChartInstance() {
  if (!window.LightweightCharts || !UI.detailModalSurface) {
    return;
  }

  if (detailChart) {
    return;
  }

  const { createChart, CandlestickSeries, HistogramSeries, LineSeries } = window.LightweightCharts;
  detailChart = createChart(UI.detailModalSurface, {
    autoSize: true,
    layout: {
      background: { type: "solid", color: "#0b0b0b" },
      textColor: "#888888",
      attributionLogo: false,
    },
    grid: {
      vertLines: { color: "rgba(255,255,255,0.04)" },
      horzLines: { color: "rgba(255,255,255,0.04)" },
    },
    crosshair: {
      vertLine: { color: "rgba(255,255,255,0.18)", width: 1, labelBackgroundColor: "#111111" },
      horzLine: { color: "rgba(255,255,255,0.18)", width: 1, labelBackgroundColor: "#111111" },
    },
    rightPriceScale: {
      borderColor: "#222222",
      scaleMargins: { top: 0.12, bottom: 0.26 },
    },
    timeScale: {
      borderColor: "#222222",
      timeVisible: true,
      secondsVisible: false,
    },
  });

  detailCandlesSeries = detailChart.addSeries(CandlestickSeries, {
    upColor: "#ffffff",
    downColor: "#666666",
    borderVisible: false,
    wickUpColor: "#ffffff",
    wickDownColor: "#666666",
  });

  detailVolumeSeries = detailChart.addSeries(HistogramSeries, {
    priceFormat: { type: "volume" },
    priceScaleId: "",
    color: "rgba(255,255,255,0.18)",
  });
  detailVolumeSeries.priceScale().applyOptions({
    scaleMargins: { top: 0.82, bottom: 0 },
  });

  detailEmaFastSeries = detailChart.addSeries(LineSeries, {
    color: "#e5e5e5",
    lineWidth: 1,
    priceLineVisible: false,
    lastValueVisible: false,
  });
  detailEmaSlowSeries = detailChart.addSeries(LineSeries, {
    color: "#7f7f7f",
    lineWidth: 1,
    priceLineVisible: false,
    lastValueVisible: false,
  });

  detailChart.subscribeCrosshairMove((param) => {
    const data = param?.seriesData?.get(detailCandlesSeries);
    if (data) {
      updateDetailStats(data);
    }
  });

  detailChartResizeHandler = () => {
    detailChart?.timeScale().fitContent();
  };
  window.addEventListener("resize", detailChartResizeHandler);
}

async function loadDetailChartData(interval, restartStream) {
  if (!supportsDetailChart(detailChartState.marketId) || !detailCandlesSeries || !detailVolumeSeries) {
    return;
  }

  detailChartState.interval = interval;
  updateDetailTimeframeButtons();
  setDetailEmptyState("Loading live candles...");

  try {
    const candles = await fetchDetailCandles(detailChartState.marketId, detailChartState.symbol, interval);
    detailChartState.candles = candles;
    renderDetailChartSeries();
    clearDetailEmptyState();

    if (restartStream) {
      startDetailChartStream();
    }
  } catch (error) {
    console.error("Detail chart load failed:", error);
    renderUnsupportedDetailChart(detailChartState.marketId, "Live candles are unavailable for this market right now.");
  }
}

async function switchDetailTimeframe(interval) {
  if (interval === detailChartState.interval || !supportsDetailChart(detailChartState.marketId)) {
    return;
  }

  await loadDetailChartData(interval, true);
}

async function fetchDetailCandles(marketId, symbol, interval) {
  if (marketId === "monad") {
    return fetchMonadDetailCandles(interval);
  }

  const url =
    `${APP_CONFIG.binanceFuturesRestBaseUrl}/klines?symbol=${encodeURIComponent(symbol)}` +
    `&interval=${encodeURIComponent(interval)}&limit=${APP_CONFIG.detailChartLimit}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Detail candle request failed with ${response.status}`);
  }

  const payload = await response.json();
  return payload.map((row) => ({
    time: Math.floor(Number(row[0]) / 1000),
    open: Number(row[1]),
    high: Number(row[2]),
    low: Number(row[3]),
    close: Number(row[4]),
    volume: Number(row[5]),
  }));
}

async function fetchMonadDetailCandles(interval) {
  try {
    const coinbaseResult = await fetchMonadCoinbaseDetailCandles(interval);
    if (coinbaseResult.candles.length >= 2) {
      detailChartState.feedLabel = coinbaseResult.feedLabel;
      return coinbaseResult.candles;
    }
  } catch (error) {
    console.warn("Coinbase Monad detail candles failed:", error);
  }

  try {
    const candles = await fetchCoinGeckoDetailCandles("monad", interval);
    if (candles.length >= 2) {
      detailChartState.feedLabel = "Data: Coinbase spot unavailable, using CoinGecko Monad market data";
      return candles;
    }
  } catch (error) {
    console.warn("CoinGecko Monad detail candles failed:", error);
  }

  const stateCandles = getDetailFallbackCandles("monad", interval);
  if (stateCandles.length) {
    detailChartState.feedLabel = "Data: Cached Monad market data";
    return stateCandles;
  }

  throw new Error("Monad detail candles are unavailable.");
}

function renderDetailChartSeries() {
  const candles = detailChartState.candles;

  if (!candles.length) {
    return;
  }

  detailCandlesSeries.setData(candles.map(toLightweightCandle));
  detailVolumeSeries.setData(
    candles.map((candle) => ({
      time: candle.time,
      value: candle.volume,
      color: candle.close >= candle.open ? "rgba(255,255,255,0.22)" : "rgba(127,127,127,0.22)",
    }))
  );

  renderDetailIndicators();
  detailChart.timeScale().fitContent();
  updateDetailTitle();
  updateDetailStats(candles[candles.length - 1]);
}

function renderDetailIndicators() {
  if (!detailChartState.candles.length) {
    return;
  }

  removeSupportResistance();

  const closes = detailChartState.candles.map((candle) => candle.close);
  const emaFast = computeEMA(detailChartState.candles, closes, 20);
  const emaSlow = computeEMA(detailChartState.candles, closes, 50);

  detailEmaFastSeries.setData(detailChartState.showEMA ? emaFast : []);
  detailEmaSlowSeries.setData(detailChartState.showEMA ? emaSlow : []);

  if (detailChartState.showLevels) {
    applySupportResistance();
  } else {
    removeSupportResistance();
  }
}

function startDetailChartStream() {
  stopDetailChartStream();

  if (detailChartState.marketId === "monad") {
    startDetailChartPolling();
    return;
  }

  if (!detailChartState.symbol || !("WebSocket" in window)) {
    return;
  }

  const streamUrl = `${APP_CONFIG.binanceFuturesWsBaseUrl}/${detailChartState.symbol.toLowerCase()}@kline_${detailChartState.interval}`;

  try {
    detailStreamSocket = new WebSocket(streamUrl);
  } catch (error) {
    console.warn("Failed to open detail chart stream:", error);
    scheduleDetailStreamReconnect();
    return;
  }

  detailStreamSocket.addEventListener("message", (event) => {
    try {
      const payload = JSON.parse(event.data);
      const candle = {
        time: Math.floor(Number(payload.k.t) / 1000),
        open: Number(payload.k.o),
        high: Number(payload.k.h),
        low: Number(payload.k.l),
        close: Number(payload.k.c),
        volume: Number(payload.k.v),
      };
      upsertDetailCandle(candle);
    } catch (error) {
      console.warn("Detail stream message ignored:", error);
    }
  });

  detailStreamSocket.addEventListener("close", scheduleDetailStreamReconnect);
  detailStreamSocket.addEventListener("error", () => {
    detailStreamSocket?.close();
  });
}

function stopDetailChartStream() {
  stopDetailChartPolling();

  if (detailStreamReconnectTimer) {
    window.clearTimeout(detailStreamReconnectTimer);
    detailStreamReconnectTimer = null;
  }

  if (detailStreamSocket) {
    detailStreamSocket.onclose = null;
    detailStreamSocket.close();
    detailStreamSocket = null;
  }
}

function scheduleDetailStreamReconnect() {
  if (!supportsDetailChart(detailChartState.marketId) || !UI.detailModal?.classList.contains("is-open")) {
    return;
  }

  if (detailStreamReconnectTimer) {
    window.clearTimeout(detailStreamReconnectTimer);
  }

  detailStreamReconnectTimer = window.setTimeout(startDetailChartStream, APP_CONFIG.marketReconnectMs);
}

function startDetailChartPolling() {
  stopDetailChartPolling();
  void pollDetailChartPrice();
  detailPollTimer = window.setInterval(pollDetailChartPrice, APP_CONFIG.detailPollMs);
}

function stopDetailChartPolling() {
  if (detailPollTimer) {
    window.clearInterval(detailPollTimer);
    detailPollTimer = null;
  }
}

async function pollDetailChartPrice() {
  if (detailChartState.marketId !== "monad" || !UI.detailModal?.classList.contains("is-open")) {
    return;
  }

  try {
    const monadQuote = await fetchMonadPreferredQuote();
    const price = monadQuote.price;

    if (!Number.isFinite(price) || price <= 0) {
      return;
    }

    detailChartState.feedLabel = monadQuote.feedLabel;

    const bucketMs = getIntervalBucketMs(detailChartState.interval);
    const now = Date.now();
    const last = detailChartState.candles[detailChartState.candles.length - 1];
    const isCurrentBucket =
      Boolean(last) && Math.floor((last.time * 1000) / bucketMs) === Math.floor(now / bucketMs);
    const baseCandle = isCurrentBucket
      ? last
      : {
          time: Math.floor(now / bucketMs) * Math.max(1, Math.floor(bucketMs / 1000)),
          open: last?.close ?? price,
          high: Math.max(last?.close ?? price, price),
          low: Math.min(last?.close ?? price, price),
          close: price,
          volume: 0,
        };
    const candle = {
      ...baseCandle,
      high: Math.max(baseCandle.high, price),
      low: Math.min(baseCandle.low, price),
      close: price,
      volume: baseCandle.volume ?? 0,
    };

    upsertDetailCandle(candle);
  } catch (error) {
    console.warn("Detail chart polling failed:", error);
  }
}

function upsertDetailCandle(candle) {
  const candles = detailChartState.candles;
  const last = candles[candles.length - 1];

  if (last && last.time === candle.time) {
    candles[candles.length - 1] = candle;
  } else {
    candles.push(candle);
  }

  if (candles.length > APP_CONFIG.detailChartLimit) {
    candles.splice(0, candles.length - APP_CONFIG.detailChartLimit);
  }

  detailCandlesSeries?.update(toLightweightCandle(candle));
  detailVolumeSeries?.update({
    time: candle.time,
    value: candle.volume,
    color: candle.close >= candle.open ? "rgba(255,255,255,0.22)" : "rgba(127,127,127,0.22)",
  });
  renderDetailIndicators();
  updateDetailStats(candle);
}

function toggleDetailEMA() {
  detailChartState.showEMA = !detailChartState.showEMA;
  UI.detailToolBar?.querySelector('[data-detail-tool="ema"]')?.classList.toggle("active", detailChartState.showEMA);
  renderDetailIndicators();
}

function toggleDetailLevels() {
  detailChartState.showLevels = !detailChartState.showLevels;
  UI.detailToolBar?.querySelector('[data-detail-tool="levels"]')?.classList.toggle("active", detailChartState.showLevels);
  renderDetailIndicators();
}

function applySupportResistance() {
  const candles = detailChartState.candles.slice(-80);

  if (!candles.length || !detailCandlesSeries) {
    return;
  }

  const support = Math.min(...candles.map((candle) => candle.low));
  const resistance = Math.max(...candles.map((candle) => candle.high));

  detailChartState.supportLine = detailCandlesSeries.createPriceLine({
    price: support,
    color: "#5f5f5f",
    lineStyle: 2,
    lineWidth: 1,
    axisLabelVisible: true,
    title: "Support",
  });
  detailChartState.resistanceLine = detailCandlesSeries.createPriceLine({
    price: resistance,
    color: "#9f9f9f",
    lineStyle: 2,
    lineWidth: 1,
    axisLabelVisible: true,
    title: "Resistance",
  });
}

function removeSupportResistance() {
  if (detailChartState.supportLine && detailCandlesSeries) {
    detailCandlesSeries.removePriceLine(detailChartState.supportLine);
    detailChartState.supportLine = null;
  }

  if (detailChartState.resistanceLine && detailCandlesSeries) {
    detailCandlesSeries.removePriceLine(detailChartState.resistanceLine);
    detailChartState.resistanceLine = null;
  }
}

function updateDetailTimeframeButtons() {
  UI.detailTimeframeBar?.querySelectorAll("button").forEach((button) => {
    button.classList.toggle("active", button.dataset.interval === detailChartState.interval);
  });
}

function updateDetailTitle() {
  const marketId = detailChartState.marketId || "market";
  const readableName = marketId.charAt(0).toUpperCase() + marketId.slice(1);
  if (UI.detailModalTitle) {
    UI.detailModalTitle.textContent = `${readableName} Live Chart`;
  }
  if (UI.detailModalSubtitle) {
    const modeLabel = detailChartState.marketId === "monad" ? "live market polling" : "live market stream";
    UI.detailModalSubtitle.textContent = `${detailChartState.interval} candles with ${modeLabel}`;
  }
  if (UI.detailModalFeedLabel) {
    UI.detailModalFeedLabel.textContent = getDetailFeedLabel(detailChartState.marketId);
  }
}

function updateDetailStats(candle) {
  if (!candle || !UI.detailStatNodes) {
    return;
  }

  const changePct = candle.open ? ((candle.close - candle.open) / candle.open) * 100 : 0;
  UI.detailStatNodes.open.textContent = formatCompactPrice(candle.open);
  UI.detailStatNodes.high.textContent = formatCompactPrice(candle.high);
  UI.detailStatNodes.low.textContent = formatCompactPrice(candle.low);
  UI.detailStatNodes.close.textContent = formatCompactPrice(candle.close);
  UI.detailStatNodes.change.textContent = formatSignedPercent(changePct);
}

function renderUnsupportedDetailChart(marketId, message = "This market does not have a supported live candlestick feed yet.") {
  detailCandlesSeries?.setData([]);
  detailVolumeSeries?.setData([]);
  detailEmaFastSeries?.setData([]);
  detailEmaSlowSeries?.setData([]);
  removeSupportResistance();
  if (UI.detailModalTitle) {
    const readableName = marketId.charAt(0).toUpperCase() + marketId.slice(1);
    UI.detailModalTitle.textContent = `${readableName} Chart`;
  }
  if (UI.detailModalSubtitle) {
    UI.detailModalSubtitle.textContent = "Market feed unavailable";
  }
  if (UI.detailModalFeedLabel) {
    UI.detailModalFeedLabel.textContent = getDetailFeedLabel(marketId);
  }
  setDetailEmptyState(message);
  UI.detailTimeframeBar?.querySelectorAll("button").forEach((button) => {
    button.disabled = true;
  });
}

function setDetailEmptyState(message) {
  if (UI.detailModalEmpty) {
    UI.detailModalEmpty.textContent = message;
    UI.detailModalEmpty.style.display = "grid";
  }
}

function supportsDetailChart(marketId) {
  return marketId === "monad" || isBinanceMarket(marketId);
}

function getDetailFeedLabel(marketId) {
  if (isBinanceMarket(marketId)) {
    return "Data: Binance Futures candles";
  }

  if (marketId === "monad") {
    return detailChartState.feedLabel || "Data: Monad market feed";
  }

  return "Data: Live chart source";
}

function getDetailFallbackCandles(marketId, interval) {
  const state = getOrCreateMarketState(marketId);

  if (state.candles.length >= 2) {
    return resampleCandlesForInterval(state.candles, interval).slice(-APP_CONFIG.detailChartLimit);
  }

  if (state.prices.length >= 2) {
    return buildCandlesFromPriceSeries(
      state.prices.map((price, index, values) => [
        Date.now() - (values.length - index) * 60000,
        price,
      ]),
      interval
    ).slice(-APP_CONFIG.detailChartLimit);
  }

  return [];
}

async function fetchCoinGeckoSpotPrice(marketId) {
  const url =
    `${APP_CONFIG.coingeckoBaseUrl}/simple/price?vs_currencies=usd&ids=${encodeURIComponent(marketId)}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Spot price request failed with ${response.status}`);
  }

  const payload = await response.json();
  return Number(payload?.[marketId]?.usd ?? 0);
}

async function fetchMonadPreferredMarket() {
  const coinbaseMarket = await fetchMonadCoinbaseMarket();
  if (coinbaseMarket) {
    return coinbaseMarket;
  }

  return fetchMonadDexScreenerMarket();
}

async function fetchMonadPreferredQuote() {
  const coinbaseQuote = await fetchMonadCoinbaseSpotQuote();
  if (coinbaseQuote) {
    return coinbaseQuote;
  }

  const fallbackPrice = await fetchCoinGeckoSpotPrice("monad");
  return {
    feedLabel: "Data: Coinbase spot unavailable, using CoinGecko Monad market data",
    price: fallbackPrice,
  };
}

async function fetchCoinGeckoDetailCandles(marketId, interval) {
  const days = getCoinGeckoDaysForInterval(interval);
  const url =
    `${APP_CONFIG.coingeckoBaseUrl}/coins/${encodeURIComponent(marketId)}/market_chart` +
    `?vs_currency=usd&days=${encodeURIComponent(days)}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`CoinGecko chart request failed with ${response.status}`);
  }

  const payload = await response.json();
  return buildCandlesFromPriceSeries(payload?.prices ?? [], interval).slice(-APP_CONFIG.detailChartLimit);
}

function getCoinGeckoDaysForInterval(interval) {
  switch (interval) {
    case "1m":
    case "3m":
    case "5m":
    case "15m":
    case "30m":
    case "1h":
      return 1;
    case "4h":
      return 7;
    case "1d":
      return 30;
    case "1w":
      return 180;
    case "1M":
      return 365;
    default:
      return 7;
  }
}

function getIntervalBucketMs(interval) {
  const minute = 60000;

  switch (interval) {
    case "1m":
      return minute;
    case "3m":
      return 3 * minute;
    case "5m":
      return 5 * minute;
    case "15m":
      return 15 * minute;
    case "30m":
      return 30 * minute;
    case "1h":
      return 60 * minute;
    case "4h":
      return 4 * 60 * minute;
    case "1d":
      return 24 * 60 * minute;
    case "1w":
      return 7 * 24 * 60 * minute;
    case "1M":
      return 30 * 24 * 60 * minute;
    default:
      return 15 * minute;
  }
}

function buildCandlesFromPriceSeries(points, interval) {
  const bucketMs = getIntervalBucketMs(interval);
  const buckets = new Map();

  points.forEach((point) => {
    const timestamp = Number(point?.[0]);
    const price = Number(point?.[1]);

    if (!Number.isFinite(timestamp) || !Number.isFinite(price) || price <= 0) {
      return;
    }

    const bucket = Math.floor(timestamp / bucketMs) * bucketMs;
    const current = buckets.get(bucket);

    if (!current) {
      buckets.set(bucket, {
        time: Math.floor(bucket / 1000),
        open: price,
        high: price,
        low: price,
        close: price,
        volume: 0,
      });
      return;
    }

    current.high = Math.max(current.high, price);
    current.low = Math.min(current.low, price);
    current.close = price;
  });

  return Array.from(buckets.values()).sort((left, right) => left.time - right.time);
}

function resampleCandlesForInterval(candles, interval) {
  const bucketMs = getIntervalBucketMs(interval);
  const buckets = new Map();

  candles.forEach((candle) => {
    const timestampMs = Number(candle.time) < 10_000_000_000 ? Number(candle.time) * 1000 : Number(candle.time);
    const bucket = Math.floor(timestampMs / bucketMs) * bucketMs;
    const current = buckets.get(bucket);

    if (!current) {
      buckets.set(bucket, {
        time: Math.floor(bucket / 1000),
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
        volume: candle.volume || 0,
      });
      return;
    }

    current.high = Math.max(current.high, candle.high);
    current.low = Math.min(current.low, candle.low);
    current.close = candle.close;
    current.volume += candle.volume || 0;
  });

  return Array.from(buckets.values()).sort((left, right) => left.time - right.time);
}

async function fetchMonadCoinbaseSpotQuote() {
  for (const productId of APP_CONFIG.monadCoinbaseProductIds) {
    try {
      const response = await fetch(`${APP_CONFIG.coinbaseExchangeBaseUrl}/products/${encodeURIComponent(productId)}/ticker`);

      if (response.status === 404) {
        continue;
      }

      if (!response.ok) {
        throw new Error(`Coinbase ticker request failed with ${response.status}`);
      }

      const payload = await response.json();
      const price = Number(payload?.price ?? 0);

      if (Number.isFinite(price) && price > 0) {
        return {
          feedLabel: `Data: Coinbase spot trade data (${productId})`,
          price,
          productId,
        };
      }
    } catch (error) {
      console.warn(`Coinbase Monad ticker failed for ${productId}:`, error);
    }
  }

  return null;
}

async function fetchMonadCoinbaseMarket() {
  const quote = await fetchMonadCoinbaseSpotQuote();

  if (!quote) {
    return null;
  }

  const sparkline = buildMonadSparklineFromSpotPrice(quote.price);
  return {
    id: "monad",
    current_price: quote.price,
    price_change_percentage_24h: estimatePercentageChangeFromSeries(sparkline),
    sparkline_in_7d: {
      price: sparkline,
    },
  };
}

async function fetchMonadCoinbaseDetailCandles(interval) {
  for (const productId of APP_CONFIG.monadCoinbaseProductIds) {
    try {
      const granularity = getCoinbaseGranularity(interval);
      const end = new Date();
      const start = new Date(end.getTime() - granularity * 300 * 1000);
      const url =
        `${APP_CONFIG.coinbaseExchangeBaseUrl}/products/${encodeURIComponent(productId)}/candles` +
        `?granularity=${granularity}&start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`;
      const response = await fetch(url);

      if (response.status === 404) {
        continue;
      }

      if (!response.ok) {
        throw new Error(`Coinbase candles request failed with ${response.status}`);
      }

      const payload = await response.json();
      const candles = payload
        .map((row) => ({
          time: Number(row[0]),
          low: Number(row[1]),
          high: Number(row[2]),
          open: Number(row[3]),
          close: Number(row[4]),
          volume: Number(row[5] || 0),
        }))
        .filter((candle) =>
          [candle.open, candle.high, candle.low, candle.close, candle.time].every((value) => Number.isFinite(value))
        )
        .sort((left, right) => left.time - right.time);

      if (!candles.length) {
        continue;
      }

      return {
        candles: resampleCandlesForInterval(candles, interval).slice(-APP_CONFIG.detailChartLimit),
        feedLabel: `Data: Coinbase spot trade data (${productId})`,
      };
    } catch (error) {
      console.warn(`Coinbase Monad candles failed for ${productId}:`, error);
    }
  }

  throw new Error("Coinbase Monad candles unavailable.");
}

function getCoinbaseGranularity(interval) {
  switch (interval) {
    case "1m":
      return 60;
    case "3m":
    case "5m":
      return 300;
    case "15m":
    case "30m":
      return 900;
    case "1h":
      return 3600;
    case "4h":
      return 21600;
    case "1d":
    case "1w":
    case "1M":
      return 86400;
    default:
      return 900;
  }
}

function buildMonadSparklineFromSpotPrice(currentPrice) {
  const steps = APP_CONFIG.marketMaxCandles;
  return Array.from({ length: steps }, (_, index) => {
    const progress = steps === 1 ? 1 : index / (steps - 1);
    const drift = Math.sin(progress * Math.PI * 2.5) * currentPrice * 0.012;
    const trend = currentPrice * (0.985 + progress * 0.02);
    return Math.max(0.000001, trend + drift);
  });
}

function estimatePercentageChangeFromSeries(series) {
  if (!Array.isArray(series) || series.length < 2) {
    return 0;
  }

  const first = Number(series[0]);
  const last = Number(series[series.length - 1]);

  if (!Number.isFinite(first) || !Number.isFinite(last) || first === 0) {
    return 0;
  }

  return ((last - first) / first) * 100;
}

async function fetchMonadDexScreenerMarket() {
  try {
    const response = await fetch(`${APP_CONFIG.dexScreenerBaseUrl}/search?q=${encodeURIComponent("monad")}`);

    if (!response.ok) {
      throw new Error(`DexScreener request failed with ${response.status}`);
    }

    const payload = await response.json();
    const pair = selectBestMonadPair(payload?.pairs || []);

    if (!pair) {
      return null;
    }

    const currentPrice = Number(pair.priceUsd || 0);
    const change24h = Number(pair.priceChange?.h24 || 0);
    const seedPrices = buildMonadSparklineFromPair(pair, currentPrice);

    return {
      id: "monad",
      current_price: currentPrice,
      price_change_percentage_24h: change24h,
      sparkline_in_7d: {
        price: seedPrices,
      },
    };
  } catch (error) {
    console.warn("DexScreener Monad market fallback failed:", error);
    return null;
  }
}

function selectBestMonadPair(pairs) {
  return [...pairs]
    .filter((pair) => pair?.chainId === "monad" && Number(pair?.priceUsd) > 0)
    .sort((left, right) => {
      const leftLiquidity = Number(left?.liquidity?.usd || 0);
      const rightLiquidity = Number(right?.liquidity?.usd || 0);
      return rightLiquidity - leftLiquidity;
    })[0] || null;
}

function buildMonadSparklineFromPair(pair, currentPrice) {
  const changePct = Number(pair?.priceChange?.h24 || 0) / 100;
  const ratio = 1 + changePct;
  const estimatedOpen = ratio <= 0 ? currentPrice : currentPrice / ratio;
  const steps = APP_CONFIG.marketMaxCandles;

  return Array.from({ length: steps }, (_, index) => {
    const progress = steps === 1 ? 1 : index / (steps - 1);
    const price = estimatedOpen + (currentPrice - estimatedOpen) * progress;
    const drift = Math.sin(progress * Math.PI * 3) * currentPrice * 0.01;
    return Math.max(0.000001, price + drift);
  });
}

function clearDetailEmptyState() {
  if (UI.detailModalEmpty) {
    UI.detailModalEmpty.style.display = "none";
  }
  UI.detailTimeframeBar?.querySelectorAll("button").forEach((button) => {
    button.disabled = false;
  });
}

function storeSessionMode(mode) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.sessionMode, mode);
  } catch (_error) {
    // Ignore storage failures in restricted contexts.
  }
}

function getStoredSessionMode() {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.sessionMode);
  } catch (_error) {
    return null;
  }
}

function toLightweightCandle(candle) {
  return {
    time: candle.time,
    open: candle.open,
    high: candle.high,
    low: candle.low,
    close: candle.close,
  };
}

function computeEMA(candles, closes, period) {
  if (!closes.length) {
    return [];
  }

  const multiplier = 2 / (period + 1);
  let ema = closes[0];

  return candles.map((candle, index) => {
    const close = closes[index];
    ema = index === 0 ? close : close * multiplier + ema * (1 - multiplier);
    return {
      time: candle.time,
      value: ema,
    };
  });
}

async function copyConnectedAddress() {
  if (!connectedAccount || connectedAccount.includes("DEMO")) {
    showToast("No live wallet address to copy.", "error");
    return;
  }

  try {
    await navigator.clipboard.writeText(connectedAccount);
    showToast("Wallet address copied.", "success", 1800);
  } catch (_error) {
    showToast("Copy failed in this browser.", "error");
  }
}

function handleViewAllTokens(event) {
  event.preventDefault();
  setActiveNav("tokens");
  setPageView("tokens");
  UI.tokensView?.querySelector(".token-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
  animateStaggeredRows(UI.tokenTable?.querySelectorAll(".dynamic-token-row") ?? [], 18);
}

function handleExportHistory(event) {
  event.preventDefault();
  const rows = currentPortfolio?.transactions?.length ? currentPortfolio.transactions : DEMO_PORTFOLIO.transactions;
  const csvRows = [
    ["title", "subtitle", "amount", "hash"],
    ...rows.map((item) => [item.title, item.subtitle, item.amountLabel, item.hash || ""]),
  ];
  const csv = csvRows
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `simple-history-${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  showToast("Transaction history exported.", "success", 1800);
}

async function handleHistoryRefresh() {
  try {
    const address = connectedAccount || "0x2A3f9e4C5b6D7e8F90123456789abCDef0123456";
    const portfolio = await fetchPortfolioData(address);
    applyPortfolioData(portfolio, true);
    setPageView("history");
    animateStaggeredRows(UI.historyList?.querySelectorAll(".dynamic-history-item") ?? [], -18);
    showToast("History refreshed.", "success", 1600);
  } catch (error) {
    console.error("Failed to refresh transaction history.", error);
    showToast("Unable to refresh history right now.", "error", 2200);
  }
}

async function handleTokensRefresh() {
  try {
    const address = connectedAccount || "0x2A3f9e4C5b6D7e8F90123456789abCDef0123456";
    const portfolio = await fetchPortfolioData(address);
    applyPortfolioData(portfolio, true);
    setPageView("tokens");
    animateStaggeredRows(UI.tokenTable?.querySelectorAll(".dynamic-token-row") ?? [], 18);
    showToast("Tokens refreshed.", "success", 1600);
  } catch (error) {
    console.error("Failed to refresh tokens.", error);
    showToast("Unable to refresh tokens right now.", "error", 2200);
  }
}

async function handleRefreshMarkets(event) {
  event.preventDefault();
  await refreshMarketCharts();
  if (!marketSocket || marketSocket.readyState === WebSocket.CLOSED) {
    startMarketPriceStream();
  }
  showToast("Live market charts refreshed.", "success", 1600);
}

function handleAlertsClick() {
  showToast("Alerts armed for large balance and network changes.", "success", 2200);
}

function handleNetworkBadgeClick() {
  if (!walletProvider || !window.ethers) {
    showToast("Monad Mainnet only. Connect a wallet to continue.", "info", 2200);
    return;
  }

  if (isOnMonadMainnet()) {
    showToast("Connected to Monad Mainnet.", "success", 1800);
    return;
  }

  void ensureMonadMainnet()
    .then(async () => {
      if (connectedAccount) {
        await bootstrapWalletSession(connectedAccount, false);
      }
      showToast("Switched to Monad Mainnet.", "success", 1800);
    })
    .catch((error) => {
      console.error("Failed to switch to Monad Mainnet:", error);
      showToast("Unable to switch to Monad Mainnet.", "error", 2200);
    });
}

function showToast(message, variant = "info", duration = 2600) {
  if (!UI.toast) {
    return;
  }

  UI.toast.textContent = message;
  UI.toast.dataset.variant = variant;

  if (toastTimer) {
    window.clearTimeout(toastTimer);
  }

  if (!window.gsap) {
    UI.toast.style.opacity = "1";
    return;
  }

  gsap.killTweensOf(UI.toast);
  gsap.to(UI.toast, {
    opacity: 1,
    y: 0,
    duration: 0.22,
    ease: "power2.out",
  });

  toastTimer = window.setTimeout(() => {
    gsap.to(UI.toast, {
      opacity: 0,
      y: 12,
      duration: 0.22,
      ease: "power2.in",
    });
  }, duration);
}

function updateConnectionStatus(message) {
  if (UI.connectStatus) {
    UI.connectStatus.textContent = message;
  }
}

function getDashboardAnimationTargets() {
  const targets = [];
  const seen = new Set();

  [
    ".sidebar",
    ".page-view.is-active .dashboard-top",
    ".page-view.is-active .balance-card",
    ".page-view.is-active .quick-actions",
    ".page-view.is-active .token-card",
    ".page-view.is-active .history-card",
    ".page-view.is-active .market-strip",
  ].forEach((selector) => {
    document.querySelectorAll(selector).forEach((node) => {
      if (!seen.has(node)) {
        seen.add(node);
        targets.push(node);
      }
    });
  });

  if (!targets.length && UI.dashboard) {
    targets.push(UI.dashboard);
  }

  return targets;
}

async function postJsonRpc(url, method, params) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id: 1,
      jsonrpc: "2.0",
      method,
      params,
    }),
  });

  if (!response.ok) {
    throw new Error(`RPC request failed with ${response.status}`);
  }

  const payload = await response.json();

  if (payload.error) {
    throw new Error(payload.error.message || "RPC request failed.");
  }

  return payload.result;
}

function resolveTokenTheme(symbol = "") {
  const lowered = symbol.toLowerCase();

  if (lowered.includes("eth")) {
    return "eth";
  }

  if (lowered.includes("btc")) {
    return "btc";
  }

  if (lowered.includes("arb")) {
    return "arb";
  }

  return "link";
}

function resolveTokenLogoUrl(symbol = "", explicitLogoUrl = "") {
  if (explicitLogoUrl) {
    return explicitLogoUrl;
  }

  const normalized = String(symbol || "").trim().toUpperCase();
  return TOKEN_LOGO_URLS[normalized] || "";
}

function renderTokenIconMarkup(token) {
  const symbol = String(token?.symbol || "").trim().toUpperCase();
  const logoUrl = resolveTokenLogoUrl(symbol, token?.logoUrl);
  const fallbackLabel = escapeHtml((symbol || token?.name || "CO").slice(0, 3));

  if (logoUrl) {
    return `
      <span class="token-icon is-logo">
        <img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(symbol || token?.name || "Token")} logo" loading="lazy" />
      </span>
    `;
  }

  return `
    <span class="token-icon is-fallback">
      <span class="token-icon-fallback">${fallbackLabel}</span>
    </span>
  `;
}

function renderHistoryIconMarkup(item) {
  const symbol = String(item?.symbol || "").trim().toUpperCase();
  const logoUrl = resolveTokenLogoUrl(symbol);
  const typeClass = escapeHtml(item?.typeClass || "send");

  if (logoUrl) {
    return `
      <span class="history-icon ${typeClass} is-logo">
        <img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(symbol)} logo" loading="lazy" />
      </span>
    `;
  }

  return `<span class="history-icon ${typeClass}"></span>`;
}

function resolveHistoryIconSymbol(item) {
  const explicit = item?.symbol || item?.outputSymbol || item?.inputSymbol;

  if (explicit) {
    return explicit;
  }

  const text = `${item?.title || ""} ${item?.amountLabel || ""}`.toUpperCase();

  if (text.includes("USDC")) {
    return "USDC";
  }

  if (text.includes("ETH")) {
    return "ETH";
  }

  if (text.includes("WMON") || text.includes("MON")) {
    return "MON";
  }

  return "MON";
}

function buildTransactionExplorerUrl(hash) {
  if (!hash || !String(hash).startsWith("0x")) {
    return "";
  }

  const baseUrl = currentChainConfig?.blockExplorerUrls?.[0] || "https://monadvision.com";
  return `${baseUrl.replace(/\/$/, "")}/tx/${hash}`;
}

function shortenAddress(address) {
  if (!address) {
    return "";
  }

  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function shortenHash(hash) {
  if (!hash) {
    return "";
  }

  return `${hash.slice(0, 10)}...${hash.slice(-6)}`;
}

function sanitizeAmount(value) {
  return String(value ?? "")
    .replace(/[^0-9.]/g, "")
    .trim();
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function formatMarketPrice(value) {
  const numeric = Number.isFinite(value) ? value : 0;
  const absolute = Math.abs(numeric);
  let minimumFractionDigits = 2;
  let maximumFractionDigits = 2;

  if (absolute > 0 && absolute < 0.1) {
    minimumFractionDigits = 3;
    maximumFractionDigits = 4;
  } else if (absolute >= 0.1 && absolute < 1) {
    minimumFractionDigits = 2;
    maximumFractionDigits = 4;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(numeric);
}

function formatSignedPercent(value) {
  const numeric = Number.isFinite(value) ? value : 0;
  const prefix = numeric >= 0 ? "+" : "";
  return `${prefix}${numeric.toFixed(2)}%`;
}

function formatTokenAmount(value) {
  const numeric = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: numeric < 1 ? 4 : 2,
    maximumFractionDigits: numeric < 1 ? 6 : 2,
  }).format(numeric);
}

function formatCompactPrice(value) {
  const numeric = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: numeric > 0 && numeric < 0.1 ? 3 : numeric < 1 ? 4 : 2,
    maximumFractionDigits: numeric > 0 && numeric < 0.1 ? 6 : numeric < 1 ? 6 : 4,
  }).format(numeric);
}

function formatTransactionDateTime(timestampMs) {
  const numericTimestamp = Number(timestampMs);

  if (!Number.isFinite(numericTimestamp) || numericTimestamp <= 0) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    hour: "numeric",
    minute: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(numericTimestamp));
}

function formatHistorySubtitle(item) {
  const subtitle = String(item?.subtitle ?? "");
  const formattedTimestamp = formatTransactionDateTime(item?.timestampMs);

  if (formattedTimestamp === "Unknown date") {
    return subtitle || formattedTimestamp;
  }

  const parts = subtitle.split(" | ");
  const detail = parts.length > 1 ? parts.slice(0, -1).join(" | ") : subtitle;

  return detail ? `${detail} | ${formattedTimestamp}` : formattedTimestamp;
}

function chunkArray(array, size) {
  const chunks = [];

  for (let index = 0; index < array.length; index += size) {
    chunks.push(array.slice(index, index + size));
  }

  return chunks;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
