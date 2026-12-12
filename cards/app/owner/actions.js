"use server";
import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { attempt, str, isUuid, withMsg } from "@/lib/actionHelpers";
import { requireOwner, startSession, endSession, clientIp } from "@/lib/auth";
import { parseMoney } from "@/lib/money";
import { generateAgentPassword } from "@/lib/password";
import * as store from "@/lib/store";
import { imageFromLink } from "@/lib/fetchImage";

const { UserError } = store;

// ---------------------------------------------------------------- login / setup

export async function ownerLogin(fd) {
  const email = str(fd, "email");
  const password = str(fd, "password");
  const key = "owner:" + (await clientIp());
  if (await store.tooManyFailures(key)) {
    redirect(withMsg("/owner/login", "err", "محاولات كثيرة خاطئة. انتظر 15 دقيقة ثم حاول مجدداً"));
  }
  const id = await store.checkOwnerLogin(email, password);
  if (!id) {
    await store.recordFailure(key);
    redirect(withMsg("/owner/login", "err", "البريد الإلكتروني أو كلمة المرور غير صحيحة"));
  }
  await store.clearFailures(key);
  await startSession("owner", id);
  await store.logLogin("owner", id);
  redirect("/owner");
}

export async function ownerLogout() {
  await endSession("owner");
  redirect("/owner/login");
}

function setupTokenOk(given) {
  const expected = process.env.OWNER_SETUP_TOKEN || "";
  if (expected.length < 16) return false;
  const a = crypto.createHash("sha256").update(String(given)).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

/** Create the owner account the first time, or reset a lost owner password. */
export async function ownerSetup(fd) {
  const key = "setup:" + (await clientIp());
  if (await store.tooManyFailures(key)) {
    redirect(withMsg("/owner/setup", "err", "محاولات كثيرة خاطئة. انتظر 15 دقيقة"));
  }
  if (!setupTokenOk(str(fd, "token"))) {
    await store.recordFailure(key);
    redirect(withMsg("/owner/setup", "err", "رمز الإعداد غير صحيح"));
  }
  if (str(fd, "password") !== str(fd, "password2")) {
    redirect(withMsg("/owner/setup", "err", "كلمتا المرور غير متطابقتين"));
  }
  await attempt(() => store.setupOwner(str(fd, "email"), str(fd, "password")), {
    okPath: "/owner/login",
    okMsg: "تم حفظ حساب المالك. سجّل الدخول الآن",
    errPath: "/owner/setup",
  });
}

export async function changeOwnerAccount(fd) {
  const owner = await requireOwner();
  const newPassword = str(fd, "newPassword");
  if (newPassword && newPassword !== str(fd, "newPassword2")) {
    redirect(withMsg("/owner/account", "err", "كلمتا المرور الجديدتان غير متطابقتين"));
  }
  await attempt(
    () => store.changeOwnerCredentials(owner.id, { currentPassword: str(fd, "currentPassword"), email: str(fd, "email"), newPassword }),
    { okPath: "/owner/account", okMsg: "تم حفظ التغييرات", errPath: "/owner/account" },
  );
}

// ---------------------------------------------------------------- orders

export async function deliver(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  await attempt(() => store.deliverOrder(id, fd.getAll("code").map((c) => String(c)), str(fd, "note")), {
    okPath: "/owner",
    okMsg: "تم تسليم الطلب للوكيل",
    errPath: "/owner",
  });
}

export async function saveCodes(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  await attempt(() => store.saveOrderCodes(id, fd.getAll("code").map((c) => String(c))), {
    okPath: "/owner",
    okMsg: "تم حفظ الأكواد وإرسالها للوكيل",
    errPath: "/owner",
  });
}

export async function refundRest(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  await attempt(() => store.refundMissing(id, str(fd, "note")), {
    okPath: "/owner",
    okMsg: (r) => `تم إرجاع ثمن ${r.missing} ${r.missing === 1 ? "كرت" : "كروت"} لمحفظة الوكيل`,
    errPath: "/owner",
  });
}

export async function refundOne(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  await attempt(() => store.refundMissing(id, "", 1), {
    okPath: "/owner",
    okMsg: (r) => (r.cancelled ? "تم إرجاع ثمن الكرت وأُلغي الطلب" : "تم إرجاع ثمن كرت واحد لمحفظة الوكيل"),
    errPath: "/owner",
  });
}

export async function cancel(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  await attempt(() => store.cancelOrder(id, str(fd, "note")), {
    okPath: "/owner",
    okMsg: "تم إلغاء الطلب وإرجاع المبلغ لمحفظة الوكيل",
    errPath: "/owner",
  });
}

// ---------------------------------------------------------------- agents

export async function addAgent(fd) {
  await requireOwner();
  const password = str(fd, "password").trim() || generateAgentPassword();
  await attempt(() => store.createAgent({ username: str(fd, "username"), phone: str(fd, "phone"), password }), {
    okPath: (id) => `/owner/agents/${id}?pw=${encodeURIComponent(password)}`,
    okMsg: "تم إنشاء الوكيل. أرسل له الاسم والرمز",
    errPath: "/owner/agents",
  });
}

export async function resetAgentPassword(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  const password = str(fd, "password").trim() || generateAgentPassword();
  await attempt(() => store.setAgentPassword(id, password), {
    okPath: `/owner/agents/${id}?pw=${encodeURIComponent(password)}`,
    okMsg: "تم تغيير رمز الوكيل",
    errPath: `/owner/agents/${id}`,
  });
}

export async function editAgent(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  await attempt(() => store.updateAgent(id, { username: str(fd, "username"), phone: str(fd, "phone") }), {
    okPath: `/owner/agents/${id}`,
    okMsg: "تم حفظ بيانات الوكيل",
    errPath: `/owner/agents/${id}`,
  });
}

export async function toggleAgent(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  const active = str(fd, "active") === "1";
  await store.setAgentActive(id, active);
  redirect(withMsg(`/owner/agents/${id}`, "ok", active ? "تم تفعيل الوكيل" : "تم إيقاف الوكيل"));
}

export async function wallet(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  const kind = str(fd, "kind") === "deduct" ? "deduct" : "topup";
  const cents = parseMoney(str(fd, "amount"));
  await attempt(
    () => {
      if (!cents) throw new UserError("اكتب مبلغاً صحيحاً، مثلاً 300");
      return store.adjustWallet(id, cents, kind, str(fd, "note"));
    },
    {
      okPath: `/owner/agents/${id}`,
      okMsg: kind === "topup" ? "تم إرسال الرصيد إلى محفظة الوكيل" : "تم خصم المبلغ من محفظة الوكيل",
      errPath: `/owner/agents/${id}`,
    },
  );
}

// ---------------------------------------------------------------- cards

/** The picture from the file chosen, or else from the pasted link, or null. */
async function readImage(fd) {
  const file = store.checkImage(fd.get("image"));
  if (file) return { bytes: Buffer.from(await file.arrayBuffer()), type: file.type };
  const link = str(fd, "imageUrl").trim();
  return link ? imageFromLink(link) : null;
}

/** Empty box = no price yet; anything else must be a valid amount. */
function priceOrNull(text) {
  if (!String(text || "").trim()) return null;
  const price = parseMoney(text);
  if (!price) throw new store.UserError("السعر غير صحيح");
  return price;
}

function productFields(fd) {
  return {
    name: str(fd, "name"),
    category: str(fd, "category"),
    description: str(fd, "description"),
    price: priceOrNull(str(fd, "price")),
  };
}

export async function addProduct(fd) {
  await requireOwner();
  await attempt(async () => store.createProduct({ ...productFields(fd), image: await readImage(fd) }), {
    okPath: "/owner/cards",
    okMsg: "تمت إضافة الكرت",
    errPath: "/owner/cards",
  });
}

export async function editProduct(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  await attempt(
    async () => {
      const image = await readImage(fd);
      await store.updateProduct(id, { ...productFields(fd), image });
      const brand = str(fd, "brand");
      if (image && brand && str(fd, "wholeBrand") === "1") return store.setBrandImage(brand, image);
      return 0;
    },
    {
      okPath: "/owner/cards",
      okMsg: (n) => (n > 1 ? `تم حفظ الكرت ووضع الصورة على ${n} كروت من نفس الشركة` : "تم حفظ الكرت"),
      errPath: `/owner/cards/${id}`,
    },
  );
}

/** Back to the cards page with the same company's pop-up open. */
function cardsBack(fd) {
  const f = str(fd, "f");
  return /^[a-z0-9:-]{1,60}$/i.test(f) ? `/owner/cards?f=${encodeURIComponent(f)}` : "/owner/cards";
}

/** Owner edits a card from the pop-up: name, price and description in one go. */
export async function quickSave(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  const back = cardsBack(fd);
  await attempt(async () => {
    const p = await store.getProduct(id);
    if (!p) throw new store.UserError("الكرت غير موجود");
    const price = priceOrNull(str(fd, "price"));
    await store.updateProduct(id, {
      name: str(fd, "name") || p.name,
      category: p.category,
      description: fd.has("description") ? str(fd, "description") : p.description,
      price,
      image: null,
    });
  }, { okPath: back, okMsg: "تم حفظ الكرت", errPath: back });
}

/** «غير متوفر» or «متوفر» for every value of one company. */
export async function familyStock(fd) {
  await requireOwner();
  const ids = fd.getAll("ids").filter((x) => typeof x === "string" && isUuid(x));
  const inStock = str(fd, "inStock") === "1";
  const back = cardsBack(fd);
  await attempt(() => store.setProductsInStock(ids, inStock), {
    okPath: back,
    okMsg: (n) => (inStock ? `كل الكروت متوفرة الآن (${n})` : `كل الكروت «غير متوفر» الآن (${n})`),
    errPath: back,
  });
}

/** Hide or show every value of one company. */
export async function familyActive(fd) {
  await requireOwner();
  const ids = fd.getAll("ids").filter((x) => typeof x === "string" && isUuid(x));
  const active = str(fd, "active") === "1";
  const back = cardsBack(fd);
  await attempt(() => store.setProductsActive(ids, active), {
    okPath: back,
    okMsg: (n) => (active ? `تم إظهار كل الكروت (${n})` : `تم إخفاء كل الكروت (${n})`),
    errPath: back,
  });
}

/** The owner's new order of the cards (from «ترتيب الكروت»). */
export async function saveOrder(fd) {
  await requireOwner();
  let groups = [];
  try { groups = JSON.parse(str(fd, "groups") || "[]"); } catch { groups = []; }
  await attempt(() => store.saveCardOrder(groups), {
    okPath: "/owner/cards",
    okMsg: "تم حفظ ترتيب الكروت، وهو نفس الترتيب في الموقع",
    errPath: "/owner/cards",
  });
}

/** Undo a delete of the last 10 minutes. */
export async function undoDelete(fd) {
  await requireOwner();
  await attempt(() => store.undoDelete(str(fd, "id")), {
    okPath: "/owner/cards",
    okMsg: (n) => `تم استرجاع ${n === 1 ? "الكرت" : `${n} كرت`} كما كان`,
    errPath: "/owner/cards",
  });
}

/** Delete every card of one company (all its values). */
export async function removeFamily(fd) {
  await requireOwner();
  const ids = fd.getAll("ids").filter((x) => typeof x === "string" && isUuid(x));
  await attempt(() => store.deleteProducts(ids), {
    okPath: "/owner/cards",
    okMsg: (n) => `تم حذف ${n} كرت. تستطيع استرجاعها خلال ${store.UNDO_MINUTES} دقائق`,
    errPath: "/owner/cards",
  });
}

export async function quickPrice(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  await attempt(() => store.setProductPrice(id, priceOrNull(str(fd, "price"))), {
    okPath: cardsBack(fd),
    okMsg: "تم حفظ السعر الجديد",
    errPath: cardsBack(fd),
  });
}

export async function toggleProduct(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  const active = str(fd, "active") === "1";
  await store.setProductActive(id, active);
  redirect(withMsg(cardsBack(fd), "ok", active ? "الكرت ظاهر الآن" : "تم إخفاء الكرت"));
}

export async function toggleStock(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  const inStock = str(fd, "inStock") === "1";
  await store.setProductInStock(id, inStock);
  redirect(withMsg(cardsBack(fd), "ok", inStock ? "الكرت متوفر الآن، ويستطيع الوكلاء شراءه" : "الكرت «غير متوفر» الآن: يراه الوكلاء ولا يستطيعون شراءه"));
}

export async function removeProduct(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  await store.deleteProduct(id);
  redirect(withMsg(cardsBack(fd), "ok", `تم حذف الكرت. تستطيع استرجاعه خلال ${store.UNDO_MINUTES} دقائق`));
}

export async function removeSelected(fd) {
  await requireOwner();
  const ids = fd.getAll("ids").filter((x) => typeof x === "string");
  await attempt(() => store.deleteProducts(ids), {
    okPath: "/owner/cards",
    okMsg: (n) => `تم حذف ${n} كرت`,
    errPath: "/owner/cards",
  });
}

export async function removeCategory(fd) {
  await requireOwner();
  const n = await store.deleteCategory(str(fd, "category"));
  redirect(withMsg("/owner/cards", "ok", `تم حذف القسم (${n} كرت)`));
}

export async function restoreCards() {
  await requireOwner();
  const n = await store.restoreCatalog();
  redirect(withMsg("/owner/cards", "ok", n ? `تمت إضافة ${n} كرت جاهز` : "كل الكروت الجاهزة موجودة بالفعل"));
}


/* ---------- ads (the big banner on the website) */

function adFields(fd) {
  return {
    title: str(fd, "title"), subtitle: str(fd, "subtitle"), buttonText: str(fd, "buttonText"),
    tabLabel: str(fd, "tabLabel"), tag: str(fd, "tag"), chips: str(fd, "chips"), familyKey: str(fd, "familyKey"),
  };
}

export async function addAd(fd) {
  await requireOwner();
  await attempt(async () => {
    const f = fd.get("media");
    if (!f || typeof f === "string" || !f.size) throw new store.UserError("اختر فيديو أو صورة للإعلان");
    const file = { bytes: new Uint8Array(await f.arrayBuffer()), type: f.type, size: f.size };
    return store.createAd({ file, ...adFields(fd) });
  }, { okPath: "/owner/ads", okMsg: "تمت إضافة الإعلان، وهو ظاهر الآن في أعلى الموقع", errPath: "/owner/ads" });
}

export async function saveAd(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  await attempt(() => store.updateAdText(id, adFields(fd)),
    { okPath: "/owner/ads", okMsg: "تم حفظ الإعلان", errPath: "/owner/ads" });
}

export async function toggleAd(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  const active = str(fd, "active") === "1";
  await attempt(() => store.setAdActive(id, active), { okPath: "/owner/ads", okMsg: active ? "الإعلان ظاهر في الموقع" : "تم إخفاء الإعلان", errPath: "/owner/ads" });
}

export async function moveAdAction(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  await attempt(() => store.moveAd(id, str(fd, "dir") === "-1" ? -1 : 1), { okPath: "/owner/ads", okMsg: "تم تغيير ترتيب الإعلانات", errPath: "/owner/ads" });
}

export async function removeAd(fd) {
  await requireOwner();
  const id = str(fd, "id");
  if (!isUuid(id)) throw new Error("bad id");
  await attempt(() => store.deleteAd(id), { okPath: "/owner/ads", okMsg: "تم حذف الإعلان", errPath: "/owner/ads" });
}
