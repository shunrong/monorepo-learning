/**
 * 用户相关类型定义
 */
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * API 响应类型
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  code?: number;
}

/**
 * 分页数据类型
 */
export interface PaginatedData<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * 主题类型
 */
export type Theme = "light" | "dark" | "auto";

/**
 * 语言类型
 */
export type Language = "zh-CN" | "en-US" | "ja-JP";

/**
 * 环境类型
 */
export type Environment = "development" | "staging" | "production";
