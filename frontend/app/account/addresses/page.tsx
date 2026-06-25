"use client";

import { Plus, Pencil, Trash2, X, Home, Navigation } from "lucide-react";
import { useEffect, useState } from "react";
// Import matching the default export from the context file
import useAddress, { Address } from "@/context/AddressContext";

type AddressForm = Omit<Address, "_id">;

export default function AddressesPage() {
  const { addresses, addAddress, updateAddress, deleteAddress } = useAddress();

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);

  const [form, setForm] = useState<AddressForm>({
    name: "",
    phone: "",
    address: "",
    city: "",
    district: "",
    state: "",
    pincode: "",
  });

  // Auto-open form if no addresses exist
  useEffect(() => {
    if (addresses.length === 0) setShowForm(true);
  }, [addresses.length]);

  const saveAddress = async () => {
    // Validation check
    const isValid = Object.values(form).every(val => typeof val === 'string' && val.trim() !== "");
    if (!isValid) return;

    if (editing) {
      await updateAddress({ ...form, _id: editing._id });
    } else {
      await addAddress(form);
    }
    resetForm();
  };

  const resetForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm({
      name: "",
      phone: "",
      address: "",
      city: "",
      district: "",
      state: "",
      pincode: "",
    });
  };

  const startEdit = (addr: Address) => {
    setEditing(addr);
    setForm({
      name: addr.name,
      phone: addr.phone,
      address: addr.address,
      city: addr.city,
      district: addr.district,
      state: addr.state,
      pincode: addr.pincode,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="max-w-5xl mx-auto pb-20 p-4">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-400 block mb-2">
            Settings / Fulfillment
          </span>
          <h1 className="text-4xl font-bold tracking-tighter text-neutral-900">
            Shipping Addresses
          </h1>
        </div>

        {!showForm && (
          <button
            onClick={() => { setEditing(null); setShowForm(true); }}
            className="group flex items-center gap-3 bg-black text-white px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-neutral-800 transition-all active:scale-95"
          >
            <Plus size={16} className="w-full md:w-auto ..." />
            Add New Entry
          </button>
        )}
      </header>

      {showForm && (
        <div className="bg-neutral-50 border border-neutral-100 p-8 md:p-12 rounded-[2.5rem] mb-16 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-xl font-bold tracking-tight">
              {editing ? "Modify Address" : "New Shipping Profile"}
            </h2>
            <button onClick={resetForm} className="p-2 hover:bg-neutral-200 rounded-full">
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            {[
              { key: "name", label: "Full Name", type: "text" },
              { key: "phone", label: "Contact Number", type: "tel" },
              { key: "city", label: "City", type: "text" },
              { key: "district", label: "District", type: "text" },
              { key: "state", label: "State", type: "text" },
              { key: "pincode", label: "Postal Code", type: "text" },
            ].map((field) => (
              <div key={field.key} className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">
                  {field.label}
                </label>
                <input
                  type={field.type}
                  className="w-full bg-white border-none rounded-xl px-5 py-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-black transition-all"
                  value={(form as any)[field.key]}
                  onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                />
              </div>
            ))}
            <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">
                Full Street Address
              </label>
              <textarea
                rows={3}
                className="w-full bg-white border-none rounded-xl px-5 py-4 text-sm font-bold shadow-sm focus:ring-2 focus:ring-black transition-all"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>

            <button
              onClick={saveAddress}
              className="md:col-span-2 bg-black text-white py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl hover:bg-neutral-800 transition-all mt-4"
            >
              {editing ? "Update Profile" : "Finalize Address"}
            </button>
          </div>
        </div>
      )}

      {addresses.length === 0 && !showForm ? (
        <div className="py-32 flex flex-col items-center justify-center text-center">
          <Navigation size={32} className="text-neutral-200 mb-8" />
          <h2 className="text-2xl font-bold tracking-tight text-neutral-400">No Shipping Records</h2>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {addresses.map((addr: Address) => (
            <div key={addr._id} className="group bg-white border border-neutral-100 p-8 rounded-[2rem] hover:shadow-2xl transition-all duration-500 relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-neutral-900 text-white rounded-xl"><Home size={18} /></div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => startEdit(addr)} className="p-2 bg-neutral-50 hover:bg-black hover:text-white rounded-lg transition-all"><Pencil size={14} /></button>
                    <button onClick={() => deleteAddress(addr._id)} className="p-2 bg-neutral-50 hover:bg-red-500 hover:text-white rounded-lg transition-all"><Trash2 size={14} /></button>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-neutral-900 mb-2">{addr.name}</h3>
                <p className="text-sm text-neutral-500 font-medium leading-relaxed mb-4">
                  {addr.address}<br />
                  {addr.city}, {addr.district}, {addr.state} - {addr.pincode}
                </p>
                <div className="pt-4 border-t border-neutral-50 flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-neutral-300">Contact /</span>
                  <span className="text-xs font-bold text-neutral-900">{addr.phone}</span>
                </div>
              </div>
              <span className="absolute -bottom-4 -right-2 text-9xl font-black text-neutral-50/50 pointer-events-none group-hover:text-neutral-100 transition-colors">
                {addresses.indexOf(addr) + 1}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}