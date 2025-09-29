import { forwardRef } from 'react';
import clsx from 'clsx';

const Input = forwardRef(({
  label,
  error,
  helperText,
  className,
  type = 'text',
  required = false,
  size = 'md',
  ...props
}, ref) => {
  const sizeClasses = {
    sm: 'px-3 py-2 text-sm min-h-[36px]',
    md: 'px-4 py-3 text-sm min-h-[40px]',
    lg: 'px-4 py-3 text-base min-h-[44px]',
  };

  const inputClasses = clsx(
    'input-base',
    sizeClasses[size],
    error && 'input-error',
    className
  );

  return (
    <div className="form-group">
      {label && (
        <label className={clsx(
          'form-label',
          required && 'form-label-required'
        )}>
          {label}
        </label>
      )}
      <input
        ref={ref}
        type={type}
        className={inputClasses}
        {...props}
      />
      {error && (
        <p className="form-error">{error}</p>
      )}
      {helperText && !error && (
        <p className="form-helper">{helperText}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
