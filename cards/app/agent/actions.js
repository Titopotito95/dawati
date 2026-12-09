"use server";
import { redirect } from "next/navigation";
import { attempt, str, isUuid, withMsg } from "@/lib/actionHelpers";
import { requireAgent, startSession, endSession, clientIp } from "@/lib/auth";
import { notifyNewOrder } from "@/lib/notify";
import * as store from "@/lib/store";

export async function agentLogin(fd) {
  const username = str(fd, "username");
  const password = str(fd, "password");
  const key = "agent:" + store.usernameKey(username).slice(0, 60) + ":" + (await clientIp());
  if (await store.tooManyFailures(key)) {
    redirect(withMsg("/agent/login", "err", "محاولات كثيرة خاطئة. انتظر 15 دقيقة ثم حاول مجدداً"));
  }
  const res = await store.checkAgentLogin(username, password, str(fd, "phone"));
  if (!res.ok) {
    await store.recordFailure(key);
    redirect(withMsg("/agent/login", "err", res.disabled ? "هذا الحساب موقوف. تواصل مع الإدارة" : "الاسم أو رقم الهاتف أو الرمز غير صحيح"));
  }
  await store.clearFailures(key);
  await startSession("agent", res.id);
  await store.logLogin("agent", res.id);
  const next = str(fd, "next");
  redirect(/^\/agent\/buy\/[0-9a-f-]{36}$/i.test(next) ? next : "/agent/orders");
}

export async function agentLogout() {
  await endSession("agent");
  redirect("/");
}

/** The agent pressed «تأكيد الشراء»: the wallet is charged and the owner gets the order. */
export async function buy(fd) {
  const agent = await requireAgent();
  const productId = str(fd, "productId");
  if (!isUuid(productId)) throw new Error("bad id");
  await attempt(
    async () => {
      const order = await store.placeOrder({
        agentId: agent.id,
        productId,
        quantity: Number(str(fd, "quantity") || "1"),
        note: str(fd, "note"),
        idempotencyKey: str(fd, "key"),
      });
      if (!order.duplicate) {
        await notifyNewOrder({ no: order.no, agentName: agent.username, productName: order.productName, quantity: order.quantity, total: order.total });
      }
      return order;
    },
    {
      okPath: "/agent/orders",
      okMsg: (o) => `✅ تم طلبك رقم #${o.no}. انتظر قليلاً، سيصلك الكود هنا في «طلباتي»`,
      errPath: `/agent/buy/${productId}`,
    },
  );
}
