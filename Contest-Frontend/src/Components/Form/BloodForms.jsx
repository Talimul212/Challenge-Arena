/* eslint-disable react/prop-types */
/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { Button, FormField, Input, TuitionForm } from "./TuitonForm";
import { addItem, loadList, send } from "../../features/campus/serviceApi";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const GroupSelect = ({ value, onChange }) => (
  <FormField>
    <Input
      as="select"
      name="bloodGroup"
      aria-label="Blood group"
      required
      value={value}
      onChange={onChange}
    >
      <option value="" disabled>
        Blood group
      </option>
      {BLOOD_GROUPS.map((group) => (
        <option key={group}>{group}</option>
      ))}
    </Input>
  </FormField>
);

const useForm = (start) => {
  const [data, setData] = useState(start);
  const handleChange = ({ target: { name, value } }) =>
    setData((old) => ({ ...old, [name]: value }));
  return [data, handleChange, setData];
};

export const BloodRequestForm = ({ onDone }) => {
  const [data, handleChange] = useForm({ bloodGroup: "", bags: "1" });
  const isSending = useRef(false);
  const dispatch = useDispatch();
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    isSending.current = true;
    const item = await addItem(
      dispatch,
      "bloodRequests",
      // The time of the phone, written so that the server understands it.
      { ...data, neededAt: new Date(data.neededAt).toISOString() },
      "/blood/requests"
    );
    isSending.current = false;
    if (item) onDone();
  };
  return (
    <div>
      <p className="text-lg text-black font-bold ">Request blood</p>
      <TuitionForm onSubmit={handleSubmit}>
        <GroupSelect value={data.bloodGroup} onChange={handleChange} />
        <FormField>
          <Input
            type="number"
            name="bags"
            min="1"
            max="20"
            required
            placeholder="Number of bags"
            value={data.bags}
            onChange={handleChange}
          />
        </FormField>
        <FormField>
          <Input
            type="text"
            name="location"
            maxLength={120}
            required
            placeholder="Location (hospital,city)"
            onChange={handleChange}
          />
        </FormField>
        <FormField>
          <label className="text-xs text-gray-500" htmlFor="neededAt">
            Needed on
          </label>
          <Input
            type="datetime-local"
            id="neededAt"
            name="neededAt"
            required
            onChange={handleChange}
          />
        </FormField>
        <FormField>
          <Input
            type="tel"
            name="phone"
            required
            placeholder="Phone number"
            onChange={handleChange}
          />
        </FormField>
        <FormField>
          <Input
            type="text"
            name="note"
            maxLength={300}
            placeholder="Note (who needs it)"
            onChange={handleChange}
          />
        </FormField>
        <Button type="submit">POST</Button>
      </TuitionForm>
    </div>
  );
};

export const DonorForm = ({ onDone }) => {
  const [data, handleChange, setData] = useForm(null);
  const isSending = useRef(false);
  const dispatch = useDispatch();
  useEffect(() => {
    let isOpen = true;
    publicRequest
      .get("/blood/profile")
      .then((res) => {
        const donor = res.data.data;
        if (isOpen) {
          setData({
            bloodGroup: donor?.bloodGroup || "",
            phone: donor?.phone || "",
            location: donor?.location || "",
            isAvailable: donor?.isAvailable ?? true,
          });
        }
      })
      .catch((err) => {
        toast.error(getErrorMessage(err));
        if (isOpen) onDone();
      });
    return () => {
      isOpen = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    isSending.current = true;
    const saved = await send("put", "/blood/profile", data);
    isSending.current = false;
    if (!saved) return;
    loadList(dispatch, "donors", "/blood/donors");
    onDone();
  };
  return (
    <div>
      <p className="text-lg text-black font-bold ">My blood profile</p>
      {!data ? (
        <p className="py-10 text-center text-gray-400">Loading...</p>
      ) : (
        <TuitionForm onSubmit={handleSubmit}>
          <GroupSelect value={data.bloodGroup} onChange={handleChange} />
          <FormField>
            <Input
              type="tel"
              name="phone"
              required
              placeholder="Phone number"
              value={data.phone}
              onChange={handleChange}
            />
          </FormField>
          <FormField>
            <Input
              type="text"
              name="location"
              maxLength={120}
              required
              placeholder="Location (area,city)"
              value={data.location}
              onChange={handleChange}
            />
          </FormField>
          <div className="w-full">
            <label className="label cursor-pointer gap-3 justify-start">
              <input
                type="checkbox"
                checked={data.isAvailable}
                onChange={(e) =>
                  setData({ ...data, isAvailable: e.target.checked })
                }
                className="checkbox checked:bg-[#00bf63]"
              />
              <span className="label-text text-[13px]">
                I can donate now. Other students can see my phone number.
              </span>
            </label>
          </div>
          <Button type="submit">SAVE</Button>
        </TuitionForm>
      )}
    </div>
  );
};
