import useSWRMutation from "swr/mutation";
import axios from "axios";
import { Body, Create, Id, Update } from "@/lib/type/customers";

const postCategory = async (
  url: string,
  { arg }: { arg: { body: Body; token: string } },
) => {
  const { body, token } = arg;
  const res = await axios.post(url, body, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export function usePostCategory() {
  const { trigger, isMutating, data, error } = useSWRMutation(
    "/api/customers",
    postCategory,
  );
  return { trigger, isMutating, data, error };
}

const CreateCustomer = async (
  url: string,
  { arg }: { arg: { body: Create[]; token: string } },
) => {
  const { body, token } = arg;
  const res = await axios.post(url, body, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export function useCreateCustomers() {
  const { trigger, isMutating, data, error } = useSWRMutation(
    "/api/customers/create",
    CreateCustomer,
  );
  return { trigger, isMutating, data, error };
}

const DeleteCustomers = async (
  url: string,
  { arg }: { arg: { body: Id; token: string } },
) => {
  const { body, token } = arg;

  const res = await axios.delete(url, {
    data: body,
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};
export function useDeleteCustomers() {
  const { trigger, isMutating, data, error } = useSWRMutation(
    "/api/customers",
    DeleteCustomers,
  );
  return { trigger, isMutating, data, error };
}

const updateCustomers = async (
  url: string,
  { arg }: { arg: { body: Update; token: string } },
) => {
  const { body, token } = arg;

  const res = await axios.put(url, {
    data: body,
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};
export function useUpdateCustomers() {
  const { trigger, isMutating, data, error } = useSWRMutation(
    "/api/customers",
    updateCustomers,
  );
  return { trigger, isMutating, data, error };
}
