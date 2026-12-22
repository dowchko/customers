import { Session } from "next-auth";
import axios from "axios";
import { useRouter } from "next/navigation";
import { checkIfTokenExpired } from "./checkToken";

interface RefreshTokens {
  accessToken: string;
  refreshToken: string;
}

interface Props {
  session: Session | null;
  router: ReturnType<typeof useRouter>;
  update: (data: RefreshTokens) => Promise<Session | null>;
}
export const getValidAccessToken = async ({
  session,
  router,
  update,
}: Props): Promise<string | null> => {
  if (!session?.accessToken || !session.refreshToken) {
    router.push("/login");
    return null;
  }

  const isExpired = checkIfTokenExpired(session.accessToken);
  if (!isExpired) return session.accessToken;

  try {
    const res = await axios.post("/api/auth/refresh", {
      refreshToken: session.refreshToken,
    });

    const result = res.data;
    if (!result?.success || !result?.accessToken) {
      router.push("/login");
      return null;
    }

    await update({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });

    return result.accessToken;
  } catch {
    router.push("/login");
    return null;
  }
};
