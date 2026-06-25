"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import API from "@/app/api/axios";
import { useAuth } from "@/context/AuthContext";

// The shape of a single address entry
export interface Address {
  _id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
}

// The shape of the data the hook will provide
interface AddressContextType {
  addresses: Address[];
  addAddress: (address: Omit<Address, "_id">) => Promise<void>;
  updateAddress: (address: Address) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  loading: boolean;
}

const AddressContext = createContext<AddressContextType | undefined>(undefined);

export function AddressProvider({ children }: { children: React.ReactNode }) {
  const { token, loading: authLoading } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch addresses only when user is authenticated
  useEffect(() => {
    if (!authLoading && token) {
      fetchAddresses();
    }
  }, [token, authLoading]);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const response = await API.get("/address");
      // Handle new response format: { success, message, data }
      const addresses = response.data.data || (Array.isArray(response.data) ? response.data : []);
      setAddresses(Array.isArray(addresses) ? addresses : []);
    } catch (error) {
      console.error("Failed to fetch addresses:", error);
    } finally {
      setLoading(false);
    }
  };

  // Function to add a new address
  const addAddress = async (addr: Omit<Address, "_id">) => {
    try {
      setLoading(true);
      const response = await API.post("/address", addr);
      // Handle new response format: { success, message, data }
      const newAddr = response.data.data || response.data;
      setAddresses((prev) => [...prev, newAddr]);
    } catch (error) {
      console.error("Failed to add address:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Function to update an existing address
  const updateAddress = async (addr: Address) => {
    try {
      setLoading(true);
      const response = await API.put(`/address/${addr._id}`, addr);
      // Handle new response format: { success, message, data }
      const updatedAddr = response.data.data || response.data;
      setAddresses((prev) => prev.map((a) => (a._id === addr._id ? updatedAddr : a)));
    } catch (error) {
      console.error("Failed to update address:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Function to remove an address
  const deleteAddress = async (id: string) => {
    try {
      setLoading(true);
      await API.delete(`/address/${id}`);
      setAddresses((prev) => prev.filter((a) => a._id !== id));
    } catch (error) {
      console.error("Failed to delete address:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AddressContext.Provider value={{ addresses, addAddress, updateAddress, deleteAddress, loading }}>
      {children}
    </AddressContext.Provider>
  );
}

// Custom hook with explicit return type
export default function useAddress(): AddressContextType {
  const context = useContext(AddressContext);
  if (context === undefined) {
    throw new Error("useAddress must be used within an AddressProvider");
  }
  return context;
}