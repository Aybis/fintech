export const groupList = [
  [
    "Onboarding & sign up",
    [
      "Splash",
      "Send money",
      "Link accounts",
      "Security",
      "Welcome",
      "Sign up",
      "Identity",
      "Profile",
    ],
  ],
  [
    "Home & wallet",
    [
      "Home",
      "Wallet",
      "Add money",
      "Notifications",
      "Insights",
      "Savings",
      "Services",
      "Bank transfer",
      "Currency converter",
    ],
  ],
  [
    "Send & request",
    [
      "Recipient",
      "Send",
      "Review payment",
      "Receipt",
      "Request",
      "Request amount",
      "Scheduled payments",
    ],
  ],
  [
    "Cards & activity",
    ["Cards", "Activity", "Transaction details", "Bills", "Rewards", "Groups"],
  ],
  [
    "Money management",
    [
      "Investing",
      "Buy Apple",
      "Order filled",
      "Borrow",
      "Linked banks",
      "Savings",
      "New goal",
    ],
  ],
];
export const reel = [
  "Receipt",
  "Wallet",
  "Send",
  "Home",
  "Insights",
  "Cards",
  "Investing",
  "Order filled",
  "Recipient",
];

export const journeys = [
  [
    "Send money",
    ["Home", "Recipient", "Send", "Review payment", "Receipt"],
    ["Tap Send", "Rachel Moore", "Review", "Confirm"],
  ],
  [
    "Request money",
    ["Home", "Request", "Request amount", "Activity"],
    ["Tap Request", "Mike Chen", "Confirm"],
  ],
  [
    "Onboarding",
    ["Splash", "Send money", "Link accounts", "Security", "Welcome", "Home"],
    ["Start", "Continue", "Continue", "Get started", "Open wallet"],
  ],
  [
    "Manage accounts",
    ["Home", "Wallet", "Linked banks"],
    ["Total balance", "Manage"],
  ],
  [
    "Save for a goal",
    ["Home", "Services", "Savings", "New goal"],
    ["More", "Savings", "New goal"],
  ],
  [
    "Investing",
    ["Home", "Services", "Investing", "Buy Apple", "Order filled"],
    ["More", "Investing", "Apple", "Buy"],
  ],
  [
    "Pay a bill",
    ["Home", "Services", "Bills", "Activity"],
    ["More", "Bills", "Pay"],
  ],
  [
    "Budget",
    ["Home", "Insights", "Activity"],
    ["Spent this month", "Category"],
  ],
  ["Card purchase", ["Home", "Cards", "Activity"], ["Cards", "Pay"]],
  [
    "Verify identity",
    ["Home", "Profile", "Identity"],
    ["Profile", "Identity & limits"],
  ],
];
export const names = {
  "Send money": "Onboarding · Send",
  "Link accounts": "Onboarding · Link",
  Security: "Onboarding · Safe",
  Recipient: "Send · Recipient",
  Send: "Send · Amount",
  Receipt: "Send · Sent",
};

export const screens = [...new Set(groupList.flatMap(([, list]) => list))];
