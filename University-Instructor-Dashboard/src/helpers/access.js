import { sideBarData } from "../demoData";

// Who can open which page. The server checks the same rights again.
export const homeOf = (role) => (role === "teacher" ? "/UI/courses" : "/");

export const canOpen = (role, path) => {
  if (path === "/UI/profile") return true;
  const page = sideBarData.find((item) => item.route === path);
  return page ? page.roles.includes(role) : role === "admin";
};
