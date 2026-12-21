// Turns a failed request into a message that can be shown to the user.
export const getErrorMessage = (err) => {
  const error = err.response?.data?.error;
  if (typeof error === "string" && error) return error;
  if (!err.response || err.response.status >= 502) {
    return "Can't reach the server. Please try again.";
  }
  return "An error occurred.";
};
