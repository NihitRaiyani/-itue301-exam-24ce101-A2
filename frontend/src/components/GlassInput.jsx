import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function GlassInput({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  error = '',
  helperText = '',
  icon: Icon,
  required = false,
  disabled = false,
  autoComplete,
  min,
  max,
  className = '',
}) {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || name;
  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;
  const errorId = error ? `${inputId}-error` : undefined;
  const helperId = helperText && !error ? `${inputId}-helper` : undefined;

  return (
    <div className={`space-y-1.5 ${className}`.trim()}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[#29251F] tracking-tight"
        >
          {label}
          {required && (
            <span className="text-[#E35336] ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className="relative">
        {Icon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#82796F]">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
        )}

        <input
          id={inputId}
          name={name}
          type={resolvedType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          min={min}
          max={max}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId || helperId}
          className={`glass-input w-full py-2.5 text-sm min-h-[44px] ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${isPassword ? 'pr-11' : 'pr-3.5'} ${
            error ? 'border-rose-600/70 focus:border-rose-600' : ''
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-[#686057] hover:text-[#29251F] transition-colors cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} className="text-xs text-rose-700 font-medium" role="alert">
          {error}
        </p>
      )}

      {!error && helperText && (
        <p id={helperId} className="text-xs text-[#686057]">
          {helperText}
        </p>
      )}
    </div>
  );
}
