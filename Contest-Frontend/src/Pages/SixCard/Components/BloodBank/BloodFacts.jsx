const facts = [
  "O- blood can be given to every blood group in an emergency.",
  "AB+ can receive red cells from every blood group.",
  "One bag is about 450 ml. The body makes this blood again in some weeks.",
  "Most healthy adults of 50 kg or more can donate.",
  "Wait about 3 to 4 months before you donate whole blood again.",
  "Drink water and eat something light before you donate.",
];

const receives = [
  ["A+", "A+, A-, O+, O-"],
  ["A-", "A-, O-"],
  ["B+", "B+, B-, O+, O-"],
  ["B-", "B-, O-"],
  ["AB+", "All groups"],
  ["AB-", "AB-, A-, B-, O-"],
  ["O+", "O+, O-"],
  ["O-", "O-"],
];

const BloodFacts = () => (
  <div className="flex flex-col gap-3">
    <ul className="ui-card flex flex-col gap-3">
      {facts.map((fact, index) => (
        <li key={fact} className="flex gap-3 text-[15px] leading-[22px]">
          <span className="w-7 h-7 shrink-0 rounded-full bg-[#FDECEC] text-[#B42318] text-[13px] font-bold flex items-center justify-center">
            {index + 1}
          </span>
          {fact}
        </li>
      ))}
    </ul>
    <div className="ui-card">
      <p className="font-bold text-[16px]">Who can receive from whom</p>
      <p className="text-[13px] ui-muted mb-3">
        The big group gets blood from the groups under it.
      </p>
      <div className="grid grid-cols-2 gap-2">
        {receives.map(([group, from]) => (
          <div key={group} className="rounded-2xl bg-[#F4F7F5] p-3">
            <p className="text-[18px] font-bold text-[#B42318]">{group}</p>
            <p className="text-[13px] text-[#3D4C44] mt-0.5">{from}</p>
          </div>
        ))}
      </div>
    </div>
    <p className="text-[13px] ui-muted px-1">
      This is general information. The hospital or the blood bank decides.
    </p>
  </div>
);

export default BloodFacts;
