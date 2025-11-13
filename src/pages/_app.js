


import React from "react";
import Layout from "../Layout/Layout";
import "@/styles/globals.css";
import { useRouter } from "next/router";
import { AuthProvider } from "@/contexts/AuthContext";
import withAuth from "@/contexts/withAuth";

const AuthWrappedComponent = (Component) => withAuth(Component);

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const isLogin = router.pathname === "/";
  const ProtectedComponent = isLogin ? Component : AuthWrappedComponent(Component);
  return (
    <AuthProvider>
      {isLogin ? (
        <ProtectedComponent {...pageProps} />
      ) : (
        <Layout>
          <ProtectedComponent {...pageProps} />
        </Layout>
      )}
    </AuthProvider>
  );
}
