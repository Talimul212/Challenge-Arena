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
  <div className="bg-white mt-2 mx-3 shadow rounded-md px-4 py-3">
    <ul className="text-sm text-gray-600">
      {facts.map((fact) => (
        <li key={fact} className="mb-2">
          &#9733; {fact}
        </li>
      ))}
    </ul>
    <p className="font-bold text-black mt-4 mb-2">Who can receive from whom</p>
    {receives.map(([group, from]) => (
      <div key={group} className="flex gap-4 items-center text-sm mb-2">
        <span className="bg-[#38b6ff] p-4 rounded-xl badge text-white w-14">
          {group}
        </span>
        <span className="text-gray-600">{from}</span>
      </div>
    ))}
    <p className="text-xs text-gray-400 mt-3">
      This is general information. The hospital or the blood bank decides.
    </p>
  </div>
);

export default BloodFacts;
