"use client";

import type { InputHTMLAttributes } from "react";
import { INPUT, LABEL } from "./formStyles";

export interface AddressValues {
  name: string;
  phone: string;
  address: string;
  address2?: string;
  city: string;
  state: string;
  zipCode: string;
  landmark?: string;
}

async function lookUpPinCode(pinCode: string) {
  try {
    const response = await fetch(
      `https://api.postalpincode.in/pincode/${pinCode}`
    );
    const [result] = await response.json();
    const office = result?.Status === "Success" && result.PostOffice?.[0];
    return office
      ? { city: office.District || "", state: office.State || "" }
      : null;
  } catch {
    // The customer can still type the city and state
    return null;
  }
}

// onChange can be called after the PIN code lookup, so the parent has to merge
// the update into its latest values.
export default function AddressFields({
  values,
  onChange,
}: {
  values: AddressValues;
  onChange: (update: Partial<AddressValues>) => void;
}) {
  const handleChange = async (name: keyof AddressValues, value: string) => {
    if (name !== "phone" && name !== "zipCode") {
      onChange({ [name]: value });
      return;
    }

    const digits = value.replace(/\D/g, "");
    onChange({ [name]: digits });
    if (name === "zipCode" && digits.length === 6) {
      const place = await lookUpPinCode(digits);
      if (place) onChange(place);
    }
  };

  const field = (
    name: keyof AddressValues,
    label: string,
    props: InputHTMLAttributes<HTMLInputElement> = {},
    hint?: string
  ) => (
    <div>
      <label htmlFor={name} className={LABEL}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type="text"
        value={values[name] ?? ""}
        onChange={(e) => handleChange(name, e.target.value)}
        aria-describedby={hint ? `${name}-hint` : undefined}
        className={INPUT}
        required
        {...props}
      />
      {hint && (
        <p id={`${name}-hint`} className="mt-2 text-sm text-gray-500">
          {hint}
        </p>
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", "Full name", { autoComplete: "name" })}
        {field(
          "phone",
          "Mobile number",
          {
            type: "tel",
            inputMode: "numeric",
            autoComplete: "tel-national",
            maxLength: 10,
            pattern: "[0-9]{10}",
            title: "Enter a 10-digit mobile number",
          },
          "10 digits, without +91"
        )}
      </div>
      {field("address", "Flat, house number, building", {
        autoComplete: "address-line1",
      })}
      {field("address2", "Area, street, village (optional)", {
        autoComplete: "address-line2",
        required: false,
      })}
      {field("landmark", "Landmark (optional)", { required: false })}
      <div className="grid items-start gap-5 sm:grid-cols-3">
        {field(
          "zipCode",
          "PIN code",
          {
            inputMode: "numeric",
            autoComplete: "postal-code",
            maxLength: 6,
            pattern: "[0-9]{6}",
            title: "Enter a 6-digit PIN code",
          },
          "Fills in city and state"
        )}
        {field("city", "City or district", {
          autoComplete: "address-level2",
        })}
        {field("state", "State", { autoComplete: "address-level1" })}
      </div>
    </div>
  );
}
