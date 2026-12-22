/* eslint-disable react/prop-types */
// DRAFT: please read these texts and change what does not fit your university.
const pages = {
  privacyPolicy: [
    [
      "What we save",
      "Your name, student ID, email, department, batch, semester, CGPA, course marks, gender and profile photo. We also save what you write in the app: messages, posts, comments, votes, ads, tuition posts, blood requests and your blood profile.",
    ],
    [
      "Who can see it",
      "Other students can see your name, photo, posts and ads. Your phone number is shown only if you write it in a blood request or in your blood profile. Your marks are shown only to you, your course teacher and the university office. The office can also see student records and what you post.",
    ],
    [
      "Messages",
      "Messages are shown only to the students in the chat. When you report a chat, the last messages are sent to the admin.",
    ],
    [
      "Password",
      "Your password is saved in a protected form. Nobody can read it, also not the admin.",
    ],
    [
      "Delete your data",
      "You can delete your own posts, ads and requests at any time. To delete your account, write to us on the Contact page.",
    ],
  ],
  termsConditions: [
    [
      "Your account",
      "The app is for students of the university. Use your own student ID and do not share your password.",
    ],
    [
      "Be polite",
      "Do not send insults, threats, spam or false information. Do not post private things about other people.",
    ],
    [
      "Buy and sell",
      "You make the deal with the other student yourself. The app does not take money and is not responsible for the item. Meet in a safe, public place.",
    ],
    [
      "Blood bank and tuition",
      "Students write these posts. Always check the information yourself. For a medical emergency call a hospital first.",
    ],
    [
      "Results and routines",
      "CGPA results and routines in the app are for help only. The official papers of the university are always right.",
    ],
    [
      "Rules",
      "The admin can delete posts or an account when somebody breaks these rules.",
    ],
  ],
};

const InfoPage = ({ page }) => (
  <div className="mt-2 ui-card !p-0 overflow-hidden">
    {pages[page].map(([title, text], index) => (
      <section
        key={title}
        className="p-4 border-b border-[#E3E9E6] last:border-0 flex gap-3"
      >
        <span className="w-7 h-7 shrink-0 rounded-full bg-[#E7F8EF] text-[#00703B] text-[13px] font-bold flex items-center justify-center">
          {index + 1}
        </span>
        <div className="min-w-0">
          <h2 className="text-[16px] font-semibold mb-1">{title}</h2>
          <p className="text-[15px] leading-[22px] text-[#3D4C44]">{text}</p>
        </div>
      </section>
    ))}
  </div>
);

export default InfoPage;
