import useSWRMutation from "swr/mutation";
import axios from "axios";
import { Body } from "@/lib/type/users";

const userList = async (
  url: string,
  { arg }: { arg: { body: Body; token: string } },
) => {
  const { body, token } = arg;
  const res = await axios.post(url, body, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export function useUserList() {
  const { trigger, isMutating, data, error } = useSWRMutation(
    "/api/users",
    userList,
  );
  return { trigger, isMutating, data, error };
}
