/* eslint-disable react/prop-types */
import {
  ModalBodyTUT,
  ModalContainerTUT,
  ModalContentTUT,
} from "../GobalStyle/GobalStyle";
import { TiDeleteOutline } from "react-icons/ti";
// The form that is shown comes in as children.
const TutorsModal = ({ handleClose, isOpen, children }) => {
  return (
    <div>
      {isOpen && (
        <ModalContainerTUT>
          <ModalContentTUT>
            <ModalBodyTUT>
              <div
                className="flex absolute right-5  text-[#00bf63]"
                onClick={handleClose}
              >
                <TiDeleteOutline size={"25px"} />
              </div>
              {children}
            </ModalBodyTUT>
          </ModalContentTUT>
        </ModalContainerTUT>
      )}
    </div>
  );
};

export default TutorsModal;
