import type { Metadata } from "next";
import AuthForm from "../components/AuthForm";

export const metadata: Metadata = {
  title: "Create an account | FashionStore",
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
