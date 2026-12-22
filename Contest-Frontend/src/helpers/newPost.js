// Opens the "new post" form of the top bar (on Newsfeed and Tuition).
// kind: the tuition type to start with, "tutor" or "tutorNeed".
export const openNewPost = (kind) =>
  window.dispatchEvent(new CustomEvent("ui:new-post", { detail: { kind } }));
