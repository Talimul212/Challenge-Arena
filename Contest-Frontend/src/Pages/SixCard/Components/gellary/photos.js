// The gallery photos that come with the app, and how categories look.
// New photos are added in the dashboard. Used by the gallery and the home page.
import G1 from "../../../../assets/gallery/1st.webp";
import G2 from "../../../../assets/gallery/2ndAnd3th.webp";
import G3 from "../../../../assets/gallery/4thand5thT0.webp";
import G4 from "../../../../assets/gallery/4thand5thT1.webp";
import G5 from "../../../../assets/gallery/4thand5thT2.webp";
import G7 from "../../../../assets/gallery/4thand5thT3.webp";
import G8 from "../../../../assets/gallery/Bu.webp";
import G9 from "../../../../assets/gallery/Department_Tour.webp";
import G10 from "../../../../assets/gallery/DepartmentParty.webp";
import G11 from "../../../../assets/gallery/FootballTeam.webp";
import G12 from "../../../../assets/gallery/TeamCSE.webp";

// The categories as the dashboard saves them, with a name and an emoji to show.
const CATEGORIES = {
  Tours: ["🚌", "Tours"],
  Partys: ["🎉", "Parties"],
  Contest: ["🏆", "Contests"],
  "BU day": ["🎓", "BU day"],
  Seminer: ["🎤", "Seminars"],
  Exhibition: ["🖼️", "Exhibitions"],
  Others: ["💚", "Others"],
};
export const look = (category) =>
  CATEGORIES[category] || ["📷", category || "Others"];

export const campusPhoto = G8;

// Photos from the BU CSE Club website, with the event names it gives.
const club = import.meta.glob("../../../../assets/gallery/club/*.webp", {
  eager: true,
  import: "default",
});
const fromClub = (rows) =>
  rows.map(([file, category, text]) => ({
    image: club[`../../../../assets/gallery/club/club-${file}.webp`],
    category,
    text,
    by: "BU CSE Club",
  }));

const clubHighlights = fromClub([
  ["27", "Contest", "Prize giving ceremony, CSE Fest 2025 🏆"],
  ["19", "Exhibition", "CSE Fest 2025 welcome wall 🚀"],
  ["1", "Seminer", "Let's Code Your Career with Programming Hero"],
  ["22", "Seminer", "MoU signing between BU CSE Club and YUNet 🤝"],
  ["31", "Contest", "Inter-department football tournament 2025 ⚽"],
  ["5", "Tours", "Hill road trip by jeep 🚙"],
  ["4", "BU day", "Bandarban University among the hills ⛰️"],
  ["35", "Seminer", "Cybersecurity awareness and IT career day"],
]);

const clubMore = fromClub([
  ["20", "Exhibition", "Project showcase at CSE Fest 2025"],
  ["21", "Contest", "Contest time at CSE Fest 2025"],
  ["23", "Contest", "Solving problems at CSE Fest 2025"],
  ["11", "Contest", "CSE Fest 2025 volunteers"],
  ["17", "Seminer", "Talk: cybersecurity awareness and future career"],
  ["25", "Seminer", "bdapps bootcamp for ethnic students"],
  ["12", "Seminer", "Business & Social English session"],
  ["24", "Seminer", "Hands-on session in the conference room"],
  ["18", "Seminer", "Seminar day in the conference room"],
  ["29", "Seminer", "Group photo after a seminar"],
  ["13", "Seminer", "Club members with guests"],
  ["2", "Seminer", "Guests at a club event"],
  ["3", "Others", "With our guests"],
  ["33", "Others", "BU CSE Club members on campus 💚"],
  ["30", "Others", "Football team ready to play ⚽"],
  ["32", "Others", "CSE football team"],
  ["6", "Others", "Football day on the field"],
  ["7", "Others", "Team photo by the river"],
  ["maincampus2", "BU day", "Bandarban University main campus"],
  ["26", "Others", "Our computer lab 💻"],
]);

const teachers = "Memories with our teachers";
export const images = [
  { image: G8, category: "BU day", text: "Our green campus in the hills" },
  {
    image: G10,
    category: "Partys",
    text: "Probably the last picnic of university life ❤️ CSE Department",
  },
  clubHighlights[0],
  { image: G9, category: "Tours", text: "Department tour day" },
  clubHighlights[1],
  { image: G11, category: "Others", text: "Our football team ⚽" },
  clubHighlights[2],
  { image: G12, category: "Contest", text: "Team CSE 💪" },
  ...clubHighlights.slice(3),
  { image: G1, category: "Tours", text: teachers },
  { image: G2, category: "Tours", text: teachers },
  { image: G3, category: "Tours", text: teachers },
  { image: G4, category: "Tours", text: teachers },
  { image: G5, category: "Tours", text: teachers },
  { image: G7, category: "Tours", text: teachers },
  ...clubMore,
];
