// How customers can reach the store. Replace these with the store's own
// details; the help pages all read them from here.
export const STORE_EMAIL = "support@ourstore.com";
export const STORE_PHONE = "+91 98765 43210";
export const STORE_ADDRESS = [
  "Shop No. 45, MG Road",
  "Connaught Place, New Delhi",
  "Delhi 110001, India",
];
export const STORE_HOURS = [
  { days: "Monday to Friday", hours: "9 AM to 6 PM" },
  { days: "Saturday", hours: "10 AM to 4 PM" },
  { days: "Sunday", hours: "Closed" },
];

export const EMAIL_HREF = `mailto:${STORE_EMAIL}`;
export const PHONE_HREF = `tel:${STORE_PHONE.replace(/\s/g, "")}`;

// How many days after delivery an item can be returned
export const RETURN_DAYS = 7;
