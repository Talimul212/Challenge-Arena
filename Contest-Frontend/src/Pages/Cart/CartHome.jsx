import { useState } from "react";
import styled from "styled-components";
import BookCards from "../../Components/Card/BookCards";
import ListState from "../../Components/Common/ListState";
import { MdOutlineAddCircle } from "react-icons/md";
import { Link } from "react-router-dom";
import { primaryColor } from "../../Components/Color/Color";
import FilterSlider from "../../Components/Slider/FilterSlider";
import { useList } from "../../hooks/useList";
import { shortDepartment } from "../../helpers/format";

const CartHome = () => {
  const { items, isLoading } = useList("ads");
  const [category, setCategory] = useState("");
  const ads = items?.filter((ad) => !category || ad.category === category);
  const departments = {};
  ads?.forEach((ad) => {
    const name = shortDepartment(ad.department);
    (departments[name] = departments[name] || []).push(ad);
  });
  return (
    <>
      <FilterSlider selected={category} onSelect={setCategory} />

      <Div>
        <div className="w-full px-2">
          <ListState isLoading={isLoading} items={ads} empty="No ads yet" />
        </div>
        {Object.keys(departments).map((department) => (
          <BookCards
            key={department}
            department={department}
            books={departments[department]}
          />
        ))}
        <Link to="/adsForm">
          <AddOption>
            <MdOutlineAddCircle className=" shadow-2xl" />
          </AddOption>
        </Link>
      </Div>
    </>
  );
};

export default CartHome;
const Div = styled.div`
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 90px;
`;
const AddOption = styled.div`
  font-size: 50px;
  position: fixed;
  z-index: 50;
  bottom: 55px;
  right: 10px;
  color: ${primaryColor};
  margin-bottom: 30ppx;
  background: white;
  border-radius: 100%;
`;
