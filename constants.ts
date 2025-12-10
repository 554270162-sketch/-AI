import { ModelProvider, Language } from "./types";

export const getAspectRatios = (lang: Language) => [
  { label: lang === 'zh-CN' ? "1:1 (正方形)" : "1:1 (Square)", value: "1:1" },
  { label: lang === 'zh-CN' ? "16:9 (横屏)" : "16:9 (Landscape)", value: "16:9" },
  { label: lang === 'zh-CN' ? "9:16 (竖屏)" : "9:16 (Portrait)", value: "9:16" },
  { label: lang === 'zh-CN' ? "4:3 (标准)" : "4:3 (Standard)", value: "4:3" },
  { label: lang === 'zh-CN' ? "3:4 (竖向标准)" : "3:4 (Portrait SD)", value: "3:4" },
];

export const getVideoResolutions = (lang: Language) => [
  { label: "720p", value: "720p" },
  { label: "1080p", value: "1080p" },
];

export const getAvailableModels = (lang: Language) => [
  { id: ModelProvider.GEMINI, name: "Google Gemini / Veo / Imagen", available: true },
  { id: ModelProvider.JIMENG, name: lang === 'zh-CN' ? "即梦 (Jimeng)" : "Jimeng (ByteDance)", available: false },
  { id: ModelProvider.QIANWEN, name: lang === 'zh-CN' ? "通义千问 (Qianwen)" : "Qianwen (Alibaba)", available: false },
];

export const PLACEHOLDER_IMAGE = "https://picsum.photos/400/300";
