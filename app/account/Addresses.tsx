"use client";

import { useEffect, useState } from "react";
import AddressFields, {
  type AddressValues,
} from "../components/AddressFields";
import Dialog from "../components/Dialog";
import {
  ERROR_BOX,
  INPUT,
  LABEL,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  TEXT_ACTION,
} from "../components/formStyles";
import { useToast } from "../context/ToastContext";

interface AddressForm extends AddressValues {
  label: string;
  isDefault: boolean;
}

interface Address extends AddressForm {
  _id: string;
}

const LABELS = ["Home", "Office", "Other"];

// Every change answers with the full list of addresses
async function requestAddresses(
  fallbackError: string,
  method = "GET",
  body?: object,
  query = ""
): Promise<Address[]> {
  const response = await fetch(`/api/auth/addresses${query}`, {
    method,
    ...(body && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || fallbackError);
  return data.addresses;
}

export default function Addresses() {
  const toast = useToast();
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState<Address | "new" | null>(null);
  const [deleting, setDeleting] = useState<Address | null>(null);

  useEffect(() => {
    requestAddresses("Failed to load addresses")
      .then(setAddresses)
      .catch((err) => {
        console.error("Failed to load addresses:", err);
        setFailed(true);
      });
  }, []);

  const handleSaved = (updated: Address[], message: string) => {
    setAddresses(updated);
    setEditing(null);
    setDeleting(null);
    toast.success(message);
  };

  return (
    <section aria-labelledby="addresses-heading">
      <div className="flex items-center justify-between gap-4">
        <h2
          id="addresses-heading"
          className="text-lg font-semibold text-gray-900"
        >
          Addresses
        </h2>
        {addresses && addresses.length > 0 && (
          <button
            type="button"
            onClick={() => setEditing("new")}
            className={`py-1 text-sm ${TEXT_ACTION}`}
          >
            Add a new address
          </button>
        )}
      </div>

      {failed ? (
        <p role="alert" className={`mt-4 ${ERROR_BOX}`}>
          We couldn&apos;t load your addresses. Please refresh the page.
        </p>
      ) : !addresses ? (
        <p role="status" className="mt-4 text-gray-600">
          Loading addresses...
        </p>
      ) : addresses.length === 0 ? (
        <div className="mt-4 rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
          <p className="font-medium text-gray-900">No saved addresses</p>
          <p className="mt-1 text-gray-600">
            Save one to choose it quickly at checkout.
          </p>
          <button
            type="button"
            onClick={() => setEditing("new")}
            className={`mt-5 ${PRIMARY_BUTTON}`}
          >
            Add an address
          </button>
        </div>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <li
              key={address._id}
              className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 sm:p-6"
            >
              <p className="flex flex-wrap items-center gap-2 font-semibold text-gray-900">
                {address.label}
                {address.isDefault && (
                  <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                    Default
                  </span>
                )}
              </p>
              <address className="mt-2 text-sm leading-6 wrap-anywhere text-gray-600 not-italic">
                <span className="block text-gray-900">{address.name}</span>
                <span className="block">
                  {[address.address, address.address2, address.landmark]
                    .filter(Boolean)
                    .join(", ")}
                </span>
                <span className="block">
                  {address.city}, {address.state} {address.zipCode}
                </span>
                <span className="block">{address.phone}</span>
              </address>
              <div className="mt-auto flex gap-6 pt-4 text-sm">
                <button
                  type="button"
                  onClick={() => setEditing(address)}
                  aria-label={`Edit ${address.label} address`}
                  className={`py-1 ${TEXT_ACTION}`}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(address)}
                  aria-label={`Delete ${address.label} address`}
                  className={`py-1 ${TEXT_ACTION}`}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <AddressDialog
          address={editing === "new" ? null : editing}
          isFirst={addresses?.length === 0}
          onSaved={handleSaved}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <DeleteDialog
          address={deleting}
          onDeleted={handleSaved}
          onClose={() => setDeleting(null)}
        />
      )}
    </section>
  );
}

function AddressDialog({
  address,
  isFirst,
  onSaved,
  onClose,
}: {
  address: Address | null;
  isFirst: boolean;
  onSaved: (addresses: Address[], message: string) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<AddressForm>({
    label: address?.label ?? "Home",
    name: address?.name ?? "",
    phone: address?.phone ?? "",
    address: address?.address ?? "",
    address2: address?.address2 ?? "",
    city: address?.city ?? "",
    state: address?.state ?? "",
    zipCode: address?.zipCode ?? "",
    landmark: address?.landmark ?? "",
    isDefault: address?.isDefault ?? isFirst,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (values: Partial<AddressForm>) =>
    setForm((prev) => ({ ...prev, ...values }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const updated = await requestAddresses(
        "We couldn't save this address.",
        address ? "PUT" : "POST",
        address ? { addressId: address._id, ...form } : form
      );
      onSaved(updated, "Address saved");
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  return (
    <Dialog
      labelledBy="address-dialog-heading"
      onClose={onClose}
      className="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="p-6 sm:p-8">
        <h2
          id="address-dialog-heading"
          className="mb-6 text-xl font-bold tracking-tight"
        >
          {address ? "Edit address" : "Add an address"}
        </h2>
        <AddressFields values={form} onChange={update} />
        <div className="mt-5">
          <label htmlFor="address-label" className={LABEL}>
            Save as
          </label>
          <select
            id="address-label"
            value={form.label}
            onChange={(e) => update({ label: e.target.value })}
            className={INPUT}
          >
            {LABELS.map((label) => (
              <option key={label}>{label}</option>
            ))}
          </select>
        </div>
        <label className="mt-5 flex min-h-11 w-fit cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={form.isDefault}
            onChange={(e) => update({ isDefault: e.target.checked })}
            className="h-4 w-4 accent-rose-600"
          />
          Choose this address by default at checkout
        </label>

        {error && (
          <p role="alert" className={`mt-4 ${ERROR_BOX}`}>
            {error}
          </p>
        )}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:flex">
          <button type="submit" disabled={saving} className={PRIMARY_BUTTON}>
            {saving ? "Saving..." : "Save address"}
          </button>
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  );
}

function DeleteDialog({
  address,
  onDeleted,
  onClose,
}: {
  address: Address;
  onDeleted: (addresses: Address[], message: string) => void;
  onClose: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setSaving(true);
    setError("");
    try {
      const updated = await requestAddresses(
        "We couldn't delete this address.",
        "DELETE",
        undefined,
        `?addressId=${address._id}`
      );
      onDeleted(updated, "Address deleted");
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  return (
    <Dialog labelledBy="delete-dialog-heading" onClose={onClose}>
      <div className="p-6 sm:p-8">
        <h2
          id="delete-dialog-heading"
          className="text-xl font-bold tracking-tight"
        >
          Delete this address?
        </h2>
        <p className="mt-2 wrap-anywhere text-gray-600">
          {address.label}: {address.address}, {address.city}
        </p>
        {error && (
          <p role="alert" className={`mt-4 ${ERROR_BOX}`}>
            {error}
          </p>
        )}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={saving}
            className={PRIMARY_BUTTON}
          >
            {saving ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
