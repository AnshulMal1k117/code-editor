import axios from "axios";
import { LANGUAGE_VERSIONS } from "./constants.js";

const DEFAULT_API_BASE_URL = "https://emkc.org/api/v2/piston";
export const DEFAULT_TIMEOUT_MS = 15000;

const baseURL =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_PISTON_API_URL) ||
  DEFAULT_API_BASE_URL;

const API = axios.create({
  baseURL,
  timeout: DEFAULT_TIMEOUT_MS,
  headers: {
    "Content-Type": "application/json",
  },
});

export const formatExecutionError = (error, timeoutMs = DEFAULT_TIMEOUT_MS) => {
  if (!error) {
    return "An unexpected error occurred while executing code.";
  }

  const seconds = Math.round(timeoutMs / 1000);
  if (
    error.name === "AbortError" ||
    error.name === "CanceledError" ||
    error.code === "ERR_CANCELED" ||
    error.code === "ECONNABORTED"
  ) {
    return `Request timed out after ${seconds}s. Check your connection or try running shorter code.`;
  }

  const status = error.response?.status;
  const apiMessage = error.response?.data?.message;

  if (status === 429) {
    return "Rate limit reached by the execution service. Wait a few seconds and try again.";
  }

  if (status >= 500) {
    return apiMessage
      ? `Execution service error (${status}): ${apiMessage}`
      : `Execution service is temporarily unavailable (${status}). Try again shortly.`;
  }

  if (status >= 400) {
    return apiMessage
      ? `Execution request rejected (${status}): ${apiMessage}`
      : `Execution request failed with status ${status}.`;
  }

  if (error.code === "ERR_NETWORK" || (!error.response && /network error/i.test(error.message || ""))) {
    return "Unable to reach the code execution service. Check your internet connection or VITE_PISTON_API_URL.";
  }

  return error.message || "Unable to run code right now.";
};

export const executeCode = async (
  language,
  sourceCode,
  client = API,
  options = {}
) => {
  const version = LANGUAGE_VERSIONS[language];
  if (!version) {
    throw new Error(`Unsupported language: ${language}`);
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const forwardAbort = () => controller.abort();
  if (options.signal) {
    if (options.signal.aborted) {
      controller.abort();
    } else {
      options.signal.addEventListener("abort", forwardAbort, { once: true });
    }
  }

  try {
    const response = await client.post(
      "/execute",
      {
        language,
        version,
        files: [{ content: sourceCode }],
      },
      { signal: controller.signal }
    );
    return response.data;
  } catch (error) {
    if (timedOut) {
      const timeoutError = new Error(formatExecutionError({ name: "AbortError" }, timeoutMs));
      timeoutError.name = "AbortError";
      timeoutError.code = "ECONNABORTED";
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timer);
    if (options.signal) {
      options.signal.removeEventListener("abort", forwardAbort);
    }
  }
};
