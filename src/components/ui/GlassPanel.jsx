export default function GlassPanel({
  children,
  className = '',
  interactive = false,
  as: Component = 'div',
  ...props
}) {
  return (
    <Component
      className={`glass-panel rounded-2xl ${
        interactive ? 'glass-panel-hover' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
