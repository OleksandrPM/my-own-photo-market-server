type Result<T, E = Error> =
  | { success: true; value: T }
  | { success: false; error: E };

export function validateAndNormalizeTag(name: string): Result<string, string> {
  const normalizedName = name.trim();

  if (!normalizedName) {
    return {
      success: false,
      error: 'Tag name cannot be empty',
    };
  }

  return {
    success: true,
    value: normalizedName,
  };
}
