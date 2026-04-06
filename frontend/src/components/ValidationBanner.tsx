interface Props {
  errors: string[];
  warnings: string[];
}

export function ValidationBanner({ errors, warnings }: Props) {
  if (!errors.length && !warnings.length) return null;

  return (
    <div className="validation-banner">
      {errors.length > 0 && (
        <div>
          <strong>Validation Errors:</strong>
          <ul>
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}
      {warnings.length > 0 && (
        <div>
          <strong>Warnings:</strong>
          <ul>
            {warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
