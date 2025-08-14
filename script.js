// Get DOM elements
const GOLD24_BOX = document.getElementById('gold-price');     // 24K
const GOLD22_BOX = document.getElementById('gold22-price');   // 22K
const GOLD21_BOX = document.getElementById('gold21-price');   // 21K
const GOLD18_BOX = document.getElementById('gold18-price');   // 18K
const SILVER_BOX = document.getElementById('silver-price');   // Silver
const COUNTDOWN = document.getElementById('countdown');

let timeLeft = 15;

// Format to 3 decimal places
function formatPrice(price) {
  const num = Number(price);
  return num.toLocaleString('en', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
}

// Fetch prices
async function fetchPrices1() {
  try {
    const response = await fetch('https://api.daralsabaek.com/api/goldAndFundBalance/getMetalPrices');
    const data = await response.json();

    if (data.isSuccess && Array.isArray(data.result)) {
      const gold24 = data.result.find(item => item.metalType === 1);
      const silver = data.result.find(item => item.metalType === 2);



    if (gold24) {
    const price24 = gold24.buyPrice24;

    // Calculate karat prices
    const price22 = price24 * (22 / 24);
    const price21 = price24 * (21 / 24);
    const price18 = price24 * (18 / 24);

    // Update boxes
    GOLD24_BOX.textContent = `${formatPrice(price24)} KWD`;  // Box 1
    GOLD22_BOX.textContent = `${formatPrice(price22)} KWD`;  // Box 2
    GOLD21_BOX.textContent = `${formatPrice(price21)} KWD`;  // Box 3
    GOLD18_BOX.textContent = `${formatPrice(price18)} KWD`;  // Box 4

    // 🔢 Box 5: Custom calculation
    const totalValue = price24 * 31.1 * 3.271;
    document.getElementById('calculated-price').textContent = `${formatPrice(totalValue)} USD`;
    }

    if (silver) {
        SILVER_BOX.textContent = `${formatPrice(silver.buyPrice24)*1000} KWD`; // Box 6
     }
    }
  } catch (error) {
    GOLD24_BOX.textContent = "Error";
    GOLD22_BOX.textContent = "Error";
    GOLD21_BOX.textContent = "Error";
    GOLD18_BOX.textContent = "Error";
    SILVER_BOX.textContent = "Error";
    console.error("Fetch failed:", error);
  }

  document.addEventListener("click", function () {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(err => {
      console.log("Fullscreen failed:", err);
    });
  }
});
}
// Global variable to store adjustments
let priceAdjustments = {
  box1: 1.0,
  box2: 1.2,
  box3: 1.3,
  box4: 1.5,
  box5: 2.0,
  box6: 0.5
};

// Load adjustments from config.json
async function loadConfig() {
  try {
    const response = await fetch('config.json');
    if (!response.ok) {
      throw new Error('Config file not found or invalid JSON');
    }
    const config = await response.json();
    priceAdjustments = config.priceAdjustments;
    console.log('Loaded adjustments:', priceAdjustments);
  } catch (error) {
    console.warn('Using default adjustments. Error loading config.json:', error);
    // Fallback to defaults if file missing/corrupted
  }
}

// Fetch prices from API
async function fetchPrices() {
  try {
    const response = await fetch('https://api.daralsabaek.com/api/goldAndFundBalance/getMetalPrices');
    const data = await response.json();

    if (data.isSuccess && Array.isArray(data.result)) {
      const gold24 = data.result.find(item => item.metalType === 1);
      const silver = data.result.find(item => item.metalType === 2);

      if (gold24) {
        const price24 = gold24.buyPrice24;

        // Calculate karat prices
        const price22 = price24 * (22 / 24);
        const price21 = price24 * (21 / 24);
        const price18 = price24 * (18 / 24);
        const totalValue = price24 * 31.1 * 3.271;

        // Reusable adjust function (prevents negative)
        const adjust = (price, amount) => Math.max(0, price - amount);

        // Update boxes with individual adjustments
        GOLD24_BOX.textContent = `${formatPrice(adjust(price24, priceAdjustments.box1))} KWD`;
        GOLD22_BOX.textContent = `${formatPrice(adjust(price22, priceAdjustments.box2))} KWD`;
        GOLD21_BOX.textContent = `${formatPrice(adjust(price21, priceAdjustments.box3))} KWD`;
        GOLD18_BOX.textContent = `${formatPrice(adjust(price18, priceAdjustments.box4))} KWD`;
        document.getElementById('calculated-price').textContent = 
          `${formatPrice(adjust(totalValue, priceAdjustments.box5))} KWD`;
      }

      if (silver && priceAdjustments.box6 !== undefined) {
        SILVER_BOX.textContent = `${formatPrice(Math.max(0, silver.buyPrice24 - priceAdjustments.box6))} KWD`;
      }
    }
  } catch (error) {
    console.error("Fetch failed:", error);
    // Show error only if needed
  }
}
// Start 15-second countdown
function startCountdown() {
  timeLeft = 3;
  COUNTDOWN.textContent = timeLeft;

  const interval = setInterval(() => {
    timeLeft--;
    COUNTDOWN.textContent = timeLeft;

    if (timeLeft <= 0) {
      fetchPrices();
      timeLeft = 15;
      COUNTDOWN.textContent = timeLeft;
    }
  }, 1000);
}

// Initial load
async function init() {
  await loadConfig();     // Load adjustments first
  fetchPrices();          // Then fetch prices
  startCountdown();
}

init();






