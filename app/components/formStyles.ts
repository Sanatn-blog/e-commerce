export const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600";

export const LABEL = "mb-2 block text-sm font-medium text-gray-900";

export const INPUT =
  "min-h-12 w-full rounded-lg border border-gray-300 bg-white px-4 text-gray-900 placeholder:text-gray-500 focus:border-transparent focus:ring-2 focus:ring-rose-600 focus:outline-none";

export const CODE_INPUT = `${INPUT} text-center text-2xl font-semibold tracking-[0.4em] tabular-nums`;

export const PRIMARY_BUTTON = `flex min-h-12 items-center justify-center gap-2 rounded-lg bg-rose-600 px-6 font-semibold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`;

export const SECONDARY_BUTTON = `flex min-h-12 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-6 font-semibold text-gray-900 transition-colors hover:border-gray-900 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`;

export const TEXT_ACTION = `rounded font-medium text-rose-600 hover:text-rose-700 hover:underline disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`;

export const ERROR_BOX =
  "rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700";
