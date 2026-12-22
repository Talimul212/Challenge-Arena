/* eslint-disable react/prop-types */
import Sheet from "../Common/Sheet";

// The form that is shown comes in as children.
const TutorsModal = ({ handleClose, isOpen, title = "New post", children }) => (
  <Sheet isOpen={isOpen} handleClose={handleClose} title={title}>
    {children}
  </Sheet>
);

export default TutorsModal;
