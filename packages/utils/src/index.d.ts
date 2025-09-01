/**
 * 格式化日期
 */
export declare function formatDate(date: Date, format?: string): string;
/**
 * 防抖函数
 */
export declare function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void;
/**
 * 深度克隆对象
 */
export declare function deepClone<T>(obj: T): T;
/**
 * 生成随机字符串
 */
export declare function generateId(length?: number): string;
//# sourceMappingURL=index.d.ts.map