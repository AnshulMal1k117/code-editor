import axios from "axios";
import { LANGUAGE_VERSIONS } from "./constants.js";

const DEFAULT_API_BASE_URL = "https://emkc.org/api/v2/piston";

const baseURL =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_PISTON_API_URL) ||
  DEFAULT_API_BASE_URL;

const API = axios.create({ baseURL });

export const executeCode = async (language, sourceCode, client = API) => {
  const version = LANGUAGE_VERSIONS[language];
  if (!version) {
    throw new Error(`Unsupported language: ${language}`);
  }

  const response = await client.post("/execute", {
    language,
    version,
    files: [{ content: sourceCode }],
  });
  return response.data;
};
