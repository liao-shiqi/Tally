"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** 搜索已并入首页顶部，旧地址自动跳转 */
export default function SearchRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/");
  }, [router]);
  return null;
}
