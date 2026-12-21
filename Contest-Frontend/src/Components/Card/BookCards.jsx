/* eslint-disable react/prop-types */
/* eslint-disable react-refresh/only-export-components */
import styled from "styled-components";
import { primaryColor, secondaryColor } from "../Color/Color";
import { Link } from "react-router-dom";
import { imageUrl } from "../../helpers/imageUrl";
import { shortDate } from "../../helpers/format";

export const adPrice = ({ option, price }) =>
  option === "Sell" ? `৳ ${price}` : option;

const BookCards = ({ department, books }) => {
  return (
    <DepartmentContainer>
      <DepartmentTitle>Department of {department}</DepartmentTitle>
      <BooksContainer>
        {books.map((book) => (
          <BookCard key={book._id}>
            <Link to={`/booksDetalis/${book._id}`}>
              <BookImage src={imageUrl(book.photoURL)} alt={book.title} loading="lazy" />
              <BookAuthor>{book.author?.name || "Former student"}</BookAuthor>
              <BookDetails>
                <BookTitle title={`${book.title}`}>
                  {book.title.length > 15
                    ? `${book.title.slice(0, 15)}..`
                    : book.title}
                </BookTitle>

                <div
                  style={{
                    marginBottom: "-8px",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <BookPrice>{adPrice(book)}</BookPrice>
                  <BookDate>{shortDate(book.createdAt)}</BookDate>
                </div>
              </BookDetails>
            </Link>
          </BookCard>
        ))}
      </BooksContainer>
    </DepartmentContainer>
  );
};

export default BookCards;

const DepartmentContainer = styled.div`
  margin-bottom: 20px;
  width: 95%;
  margin: 0 auto;
`;

const DepartmentTitle = styled.h2`
  font-size: 24px;
  margin-top: 20px;
  color: ${secondaryColor};
  font-weight: 600;
  margin-bottom: 5px;
`;

const BooksContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
`;

const BookCard = styled.div`
  background-color: #ffffff;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  border-radius: 10px;
  overflow: hidden;
  width: calc(50% - 7.5px); /* two in a row */
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const BookImage = styled.img`
  width: 100vw;
  height: 170px;
  border-top-right-radius: 10px;
  border-top-left-radius: 10px;
  object-fit: cover;
`;

const BookDetails = styled.div`
  width: 100%;
  padding: 10px;
`;

const BookTitle = styled.h3`
  font-size: 18px;
  margin: 10px 0;
  &:hover {
    color: ${primaryColor};
  }
`;

const BookAuthor = styled.p`
  font-size: 14px;
  margin-bottom: 5px;
  color: white;
  border-radius: 5px;
  margin: -13px auto 0 auto;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  z-index: 10;
  position: relative;
  width: 150px;
  max-width: 90%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  text-align: center;
  padding: 2px 10px 2px 10px;
  background: ${primaryColor};
`;

const BookPrice = styled.p`
  font-size: 14px;
  color: red;
  font-weight: bold;
  margin-bottom: 5px;
`;

const BookDate = styled.p`
  font-size: 14px;
  color: gray;
`;
