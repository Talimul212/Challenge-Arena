import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import styled from "styled-components";
import { send } from "../../features/campus/serviceApi";

const ContactUsContainer = styled.div`
  margin: 20px;
`;

const ContactForm = styled.form`
  max-width: 400px;
  margin: 0 auto;
  border: 1px solid #ccc;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
`;

const FormTitle = styled.h2`
  font-size: 24px;
  margin-bottom: 20px;
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  font-weight: bold;
  margin-bottom: 5px;
`;

const Input = styled.input`
  width: 100%;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  resize: vertical;
`;

const SubmitButton = styled.button`
  background-color: #3498db;
  color: white;
  padding: 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
`;

const ContactUs = () => {
  const { currentUser } = useSelector((state) => state?.auth);
  const [formData, setFormData] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    message: "",
  });
  const isSending = useRef(false);
  const handleChange = ({ target: { name, value } }) =>
    setFormData((old) => ({ ...old, [name]: value }));
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    isSending.current = true;
    const sent = await send("post", "/contact", formData);
    isSending.current = false;
    if (sent) setFormData((old) => ({ ...old, message: "" }));
  };

  return (
    <ContactUsContainer>
      <FormTitle>Contact Us</FormTitle>
      <ContactForm onSubmit={handleSubmit}>
        <FormGroup>
          <Label htmlFor="name">Name:</Label>
          <Input
            type="text"
            id="name"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
          />
        </FormGroup>
        <FormGroup>
          <Label htmlFor="email">Email:</Label>
          <Input
            type="email"
            id="email"
            name="email"
            required
            value={formData.email}
            onChange={handleChange}
          />
        </FormGroup>
        <FormGroup>
          <Label htmlFor="message">Message:</Label>
          <TextArea
            id="message"
            name="message"
            rows="4"
            maxLength={2000}
            required
            value={formData.message}
            onChange={handleChange}
          />
        </FormGroup>
        <SubmitButton type="submit">Submit</SubmitButton>
      </ContactForm>
    </ContactUsContainer>
  );
};

export default ContactUs;
