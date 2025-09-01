import type { Theme, Language } from "./types";

/**
 * 应用常量
 */
export const APP_CONFIG = {
  NAME: "Monorepo Learning App",
  VERSION: "1.0.0",
  DESCRIPTION: "学习 Monorepo 架构的示例应用",
} as const;

/**
 * API 相关常量
 */
export const API_CONFIG = {
  BASE_URL:
    process.env.NODE_ENV === "production"
      ? "https://api.example.com"
      : "http://localhost:3001",
  TIMEOUT: 10000,
  RETRY_TIMES: 3,
} as const;

/**
 * 路由常量
 */
export const ROUTES = {
  HOME: "/",
  ABOUT: "/about",
  DASHBOARD: "/dashboard",
  PROFILE: "/profile",
  LOGIN: "/login",
  LOGOUT: "/logout",
} as const;

/**
 * 默认配置
 */
export const DEFAULT_SETTINGS = {
  THEME: "light" as Theme,
  LANGUAGE: "zh-CN" as Language,
  PAGE_SIZE: 20,
} as const;

/**
 * 存储键名
 */
export const STORAGE_KEYS = {
  USER: "user",
  TOKEN: "token",
  SETTINGS: "settings",
  THEME: "theme",
} as const;
