import React from "react";

export interface CardProps {
  /** 卡片标题 */
  title?: string;
  /** 卡片内容 */
  children: React.ReactNode;
  /** 是否显示边框 */
  bordered?: boolean;
  /** 是否显示阴影 */
  shadow?: boolean;
  /** 自定义类名 */
  className?: string;
  /** 自定义样式 */
  style?: React.CSSProperties;
}

export const Card: React.FC<CardProps> = ({
  title,
  children,
  bordered = true,
  shadow = true,
  className = "",
  style,
}) => {
  const baseClasses = "card";
  const classes = [
    baseClasses,
    bordered ? "card-bordered" : "",
    shadow ? "card-shadow" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} style={style}>
      {title && (
        <div className="card-header">
          <h3 className="card-title">{title}</h3>
        </div>
      )}
      <div className="card-body">{children}</div>
    </div>
  );
};
